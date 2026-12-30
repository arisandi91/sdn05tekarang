"""PDF sintetis dibentuk di memori. Seluruh permintaan dilayani lokal."""
from io import BytesIO
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
from reportlab.pdfgen.canvas import Canvas

root=Path(__file__).resolve().parents[1]/"dist"/"bos"
def make(lines):
    buf=BytesIO()
    c=Canvas(buf)
    for i,s in enumerate(lines):
        c.drawString(20,800-18*i,s)
    c.save()
    return dict(name="dokumen.pdf",mimeType="application/pdf",buffer=buf.getvalue())

saved=[]
ringkasan=None
def respond(r):
    global ringkasan
    u=urlsplit(r.request.url)
    if u.hostname=="panel.test":
        path=(root/u.path.strip("/")).resolve()
        if path.is_relative_to(root) and path.is_file():
            return r.fulfill(path=path)
    if u.hostname=="sdn05-api.arisandi91.workers.dev":
        b=r.request.post_data_json if r.request.method=="POST" else {}
        if b.get("action")=="laporan_simpan":
            d=b["data"]
            saved.append(d)
            if d.get("rkas"):
                ringkasan=dict(pagu=1000,bulan=[],revisi=d["revisi"],versiRkas=1)
            if d.get("bulanan"):
                for doc in d["bulanan"]:
                    ringkasan["bulan"]=[x for x in ringkasan["bulan"] if x["bulan"]!=doc["bulan"]]+[dict(bulan=doc["bulan"],realisasi=sum(x["realisasi"] for x in doc["baris"]))]
            if d.get("koreksi"):
                ringkasan["bulan"]=[x for x in ringkasan["bulan"] if x["bulan"]!=d["koreksi"]["bulan"]]
        return r.fulfill(headers={"Access-Control-Allow-Origin":"*"},json=dict(ok=True,versi=len(saved),ringkasan=ringkasan,profil=dict(izin=1,nama="Uji",peran=["Pengelola"],aplikasi=[])))
    r.abort()

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which("chromium"))
    page=browser.new_page(service_workers="block")
    page.set_default_timeout(6000)
    page.add_init_script("sessionStorage.bos_session='uji'")
    page.route("**/*",respond)
    page.goto("https://panel.test/index.html")
    page.get_by_role("button",name="Unggah Pembelanjaan",exact=True).click()
    expect(page.get_by_text("Anggaran belum tersedia")).to_be_visible()
    page.get_by_role("button",name="Buka Unggah ARKAS").click()
    expect(page.locator("[name=bulanan]")).to_have_count(0)
    year=page.input_value('[name=tahun]')
    ident=["NPSN : 30100630","Nama Sekolah : SDN 05 Tekarang"]
    page.set_input_files('[name=rkas]',make(["KERTAS KERJA RENCANA KEGIATAN DAN ANGGARAN SEKOLAH (RKAS) PER TAHAP",
        *ident,"TAHUN ANGGARAN : "+year,"Tahap : I DAN II","Total Penerimaan 1.000",
        "Kode Uraian Tahap I Tahap II Jumlah","01 A 600 400 1.000","01.01 B 600 400 1.000",
        "01.01.01 C 600 400 1.000","01.01.01 5.1.2 Contoh 600 400 1.000","Jumlah Belanja 600 400 1.000","1/1"]))
    page.fill('[name=tanggalPengesahan]',year+"-01-01")
    page.get_by_text("Periksa dokumen").click()
    expect(page.locator('.pn-preview')).to_contain_text("Rp1.000")
    expect(page.locator('.pn-preview')).to_contain_text("Realisasi tidak wajib")
    expect(page.get_by_role("button",name="Simpan",exact=True)).to_be_disabled()
    page.check('[name=konfirmasi]')
    page.get_by_role("button",name="Simpan",exact=True).click()
    expect(page.get_by_role("button",name="Simpan",exact=True)).to_be_disabled()
    expect(page.locator('.pn-preview')).to_be_empty()
    assert saved and saved[0]["rkas"] and saved[0]["bulanan"]==[]
    expect(page.get_by_role("heading",name="RKAS tersimpan")).to_be_visible()
    expect(page.get_by_role("button",name="Ganti PDF RKAS aktif")).to_be_visible()
    page.get_by_role("button",name="Unggah Pembelanjaan",exact=True).click()
    expect(page.locator("[name=rkas]")).to_have_count(0)
    expect(page.locator("[name=tanggalPengesahan]")).to_have_count(0)
    page.set_input_files('[name=bulanan]',make(["BUKU PEMBANTU RINCIAN OBJEK BELANJA",
        "Bulan Januari Tahun "+year,*ident,"Anggaran Belanja : Rp 1.000",
        "Tanggal No BKU Uraian Realisasi Jumlah Sisa Anggaran",
        "05-01-"+year+" B1 Privat 250 250 750","Total Realisasi 250","1/1"]))
    page.get_by_text("Periksa dokumen").click()
    expect(page.locator('.pn-preview')).to_contain_text("Rp250")
    page.check('[name=konfirmasi]')
    page.get_by_role("button",name="Simpan",exact=True).click()
    expect(page.get_by_role("button",name="Simpan",exact=True)).to_be_disabled()
    expect(page.locator('.pn-preview')).to_be_empty()
    assert len(saved)==2 and saved[1]["rkas"] is None and len(saved[1]["bulanan"])==1
    page.set_input_files('[name=bulanan]',make(["BUKU PEMBANTU RINCIAN OBJEK BELANJA",
        "Bulan Februari Tahun "+year,*ident,"Anggaran Belanja : Rp 1.000",
        "Tanggal No BKU Uraian Realisasi Jumlah Sisa Anggaran",
        "Menyetujui, Kec. Contoh, 28 Februari "+year,"Kepala Sekolah Bendahara,",
        "Nama sintetis","Buku Rincian Pembatu Objek Februari "+year+" Halaman 1 dari 1"]))
    page.get_by_text("Periksa dokumen").click()
    expect(page.locator('.pn-preview')).to_contain_text("Nihil transaksi (Rp0): Februari")
    expect(page.locator('.pn-preview')).to_contain_text("Rp0 · Nihil")
    page.check('[name=konfirmasi]')
    page.get_by_role("button",name="Simpan",exact=True).click()
    expect(page.locator('.pn-preview')).to_be_empty()
    assert len(saved)==3 and saved[2]["bulanan"][0]["baris"]==[] and saved[2]["bulanan"][0]["totalTercetak"] is None
    expect(page.get_by_role("heading",name="Laporan pembelanjaan tersimpan")).to_be_visible()
    expect(page.get_by_role("heading",name="Januari",exact=True)).to_be_visible()
    expect(page.get_by_role("heading",name="Februari",exact=True)).to_be_visible()
    page.get_by_role("button",name="Ganti PDF Februari").click()
    expect(page.get_by_text("Mengganti Februari.",exact=False)).to_be_visible()
    page.set_input_files('[name=bulanan]',make(["BUKU PEMBANTU RINCIAN OBJEK BELANJA",
        "Bulan Januari Tahun "+year,*ident,"Anggaran Belanja : Rp 1.000",
        "Tanggal No BKU Uraian Realisasi Jumlah Sisa Anggaran",
        "05-01-"+year+" B1 Privat 250 250 750","Total Realisasi 250","1/1"]))
    page.get_by_text("Periksa dokumen").click()
    expect(page.locator('.pn-preview')).to_contain_text("PDF pengganti harus untuk Februari")
    page.get_by_role("button",name="Batal ganti PDF").click()
    page.get_by_role("button",name="Unggah ARKAS",exact=True).click()
    expect(page.get_by_role("button",name="Hapus RKAS aktif")).to_be_disabled()
    page.get_by_role("button",name="Unggah Pembelanjaan",exact=True).click()
    page.once("dialog",lambda d:d.dismiss())
    page.get_by_role("button",name="Hapus Februari").click()
    expect(page.get_by_role("heading",name="Februari",exact=True)).to_be_visible()
    page.once("dialog",lambda d:d.accept())
    page.get_by_role("button",name="Hapus Februari").click()
    expect(page.get_by_role("heading",name="Februari",exact=True)).to_have_count(0)
    expect(page.get_by_role("heading",name="Januari",exact=True)).to_be_visible()
    assert saved[-1]["koreksi"]==dict(aksi="hapus_bulan",bulan=2)
    page.get_by_role("button",name="Input Penerimaan Dana",exact=True).click()
    expect(page.locator("[name=rkas],[name=bulanan]")).to_have_count(0)
    browser.close()
