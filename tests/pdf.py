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
publikasi=[]
def respond(r):
    u=urlsplit(r.request.url)
    if u.hostname=="panel.test":
        path=(root/u.path.strip("/")).resolve()
        if path.is_relative_to(root) and path.is_file():
            return r.fulfill(path=path)
    if u.hostname=="api.sdn05tekarang.sch.id":
        b=r.request.post_data_json if r.request.method=="POST" else {}
        if b.get("action")=="laporan_simpan":
            saved.append(b["data"])
            publikasi.append(b.get("terbit"))
        if b.get("sumber")=="BOS Kinerja":
            ringkasan=dict(pagu=1000,bulan=[dict(bulan=3,realisasi=100),dict(bulan=4,realisasi=0),dict(bulan=5,realisasi=50)])
        else:
            bulan={}
            for data in saved:
                for doc in data.get("bulanan",[]):
                    bulan[doc["bulan"]]=doc["totalTercetak"] if doc["totalTercetak"] is not None else 0
            ringkasan=dict(pagu=1000,bulan=[dict(bulan=k,realisasi=v) for k,v in bulan.items()]) if saved else None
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
    status=page.locator(".pn-bos-status")
    expect(status.locator("[data-bulan]")).to_have_count(12)
    expect(status.locator("[data-status=belum]")).to_have_count(12)
    expect(status).to_contain_text("0 dari 12 bulan tersimpan")
    page.select_option('[name=sumber]',"BOS Kinerja")
    expect(status).to_contain_text("3 dari 12 bulan tersimpan")
    expect(status.locator("[data-bulan='3']")).to_contain_text("Sudah tersimpan")
    expect(status.locator("[data-bulan='4']")).to_contain_text("Nihil · tersimpan")
    expect(status.locator("[data-bulan='5']")).to_contain_text("Rp50")
    expect(status.locator("[data-status=belum]")).to_have_count(9)
    page.set_viewport_size(dict(width=390,height=844))
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.set_viewport_size(dict(width=1280,height=800))
    page.select_option('[name=sumber]',"BOS Reguler")
    expect(status).to_contain_text("0 dari 12 bulan tersimpan")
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
    page.get_by_role("button",name="Unggah Pembelanjaan",exact=True).click()
    expect(page.locator("[name=rkas]")).to_have_count(0)
    expect(page.locator("[name=tanggalPengesahan]")).to_have_count(0)
    page.set_input_files('[name=bulanan]',make(["BUKU PEMBANTU RINCIAN OBJEK BELANJA",
        "Bulan Januari Tahun "+year,*ident,"Anggaran Belanja : Rp 1.000",
        "Tanggal No BKU Uraian Realisasi Jumlah Sisa Anggaran",
        "05-01-"+year+" B1 Privat 250 250 750","Total Realisasi 250","1/1"]))
    page.get_by_text("Periksa dokumen").click()
    expect(page.locator('.pn-preview')).to_contain_text("Rp250")
    expect(status.locator("[data-bulan='1']")).to_contain_text("Belum diunggah")
    page.check('[name=konfirmasi]')
    page.get_by_role("button",name="Simpan",exact=True).click()
    expect(page.get_by_role("button",name="Simpan",exact=True)).to_be_disabled()
    expect(page.locator('.pn-preview')).to_be_empty()
    assert len(saved)==2 and saved[1]["rkas"] is None and len(saved[1]["bulanan"])==1
    expect(status).to_contain_text("1 dari 12 bulan tersimpan")
    expect(status.locator("[data-bulan='1']")).to_contain_text("Sudah tersimpan")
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
    expect(status).to_contain_text("2 dari 12 bulan tersimpan")
    expect(status.locator("[data-bulan='1']")).to_contain_text("Rp250")
    expect(status.locator("[data-bulan='2']")).to_contain_text("Nihil · tersimpan")
    expect(status.locator("[data-status=belum]")).to_have_count(10)
    page.get_by_role("button",name="Input Penerimaan Dana",exact=True).click()
    expect(page.locator("[name=rkas],[name=bulanan]")).to_have_count(0)
    page.set_viewport_size(dict(width=390,height=844))
    page.get_by_role("button",name="Tambah pencairan",exact=True).click()
    tahun=page.input_value("[name=tahun]")
    page.fill("[name=tanggal]",tahun+"-01-15")
    page.fill("[name=nominal]","800")
    page.get_by_role("button",name="Simpan dan terbitkan",exact=True).click()
    expect(page.locator("[name=nominal]")).to_have_count(0)
    assert publikasi[-1] is True and saved[-1]["hanyaPenerimaan"] is True
    assert saved[-1]["penerimaan"][0]["nominal"]==800
    expect(page.locator(".pn-notif-simpan")).to_contain_text("diterbitkan di portal")
    page.get_by_role("button",name="Tutup notifikasi").click()
    expect(page.locator(".pn-notif-simpan")).to_be_hidden()
    browser.close()
