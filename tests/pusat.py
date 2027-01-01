from pathlib import Path
from shutil import which
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]/"dist"/"belutmetik"
def route(r):
    url=urlsplit(r.request.url)
    if url.hostname=="pusat.test":
        path=(root/(url.path.strip("/") or "index.html")).resolve()
        if path.is_relative_to(root) and path.is_file():
            return r.fulfill(path=path)
    if url.hostname=="api.sdn05tekarang.sch.id":
        b=r.request.post_data_json if r.request.method=="POST" else {}
        if (b or {}).get("action")=="admin_kop_baca":
            return r.fulfill(headers={"Access-Control-Allow-Origin":"*"},json=dict(ok=True,versi=0,data=None))
        if (b or {}).get("action")=="admin_kop_simpan":
            assert b["konfirmasi"] and b["versi"]==0 and b["data"]["baris"][0]["teks"]=="Kop sekolah uji"
            return r.fulfill(headers={"Access-Control-Allow-Origin":"*"},json=dict(ok=True,versi=1,data=b["data"]))
        return r.fulfill(headers={"Access-Control-Allow-Origin":"*"},json=dict(ok=True,profil=dict(superAdmin=True,pribadi=False,nama="Super Admin",aplikasi=[],peran=["Super Admin"]),akun=3,aduan=2,data=[],aplikasi=[dict(scope="mutu",versi=0,sesi=1)]))
    r.abort()

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which("chromium"))
    page=browser.new_page(service_workers="block")
    page.set_default_timeout(3000)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.route("**/*",route)
    page.goto("https://pusat.test")
    expect(page.locator("#pw")).to_be_visible()
    expect(page.locator("#admin-username,#admin-otp")).to_have_count(0)
    page.evaluate("sessionStorage.sdn05_admin_session='uji'")
    page.reload()
    assert not errors,errors
    expect(page.locator(".pusat-metrik-kartu",has_text="Akun pegawai").locator("strong")).to_have_text("3")
    for i in range(8):
        b=page.locator("#dash .pn-menu button").nth(i)
        expect(b.locator('svg')).to_have_count(1)
        b.click()
        expect(page.locator(".panel-tab:visible h2").first).to_have_text(b.inner_text())
    page.locator('[data-tab="tab-profil"]').click()
    page.locator("#kop-muat").click()
    expect(page.locator("#kop-editor .sdn-kop")).to_contain_text("SDN 05 Tekarang")
    page.locator("#kop-editor").get_by_label("Teks",exact=True).first.fill("Kop sekolah uji")
    expect(page.locator("#kop-editor .sdn-kop")).to_contain_text("Kop sekolah uji")
    page.get_by_role("button",name="Simpan kop",exact=True).click()
    expect(page.locator("#kop-pesan")).to_contain_text("Kop tersimpan")
    assert not errors,errors
    page.close()
    # Panel lama tetap tersedia selama migrasi Humas; semua jaringan dicegat.
    old=browser.new_page(service_workers="block")
    old.set_default_timeout(4000)
    requests=[]
    generation=[0]
    web=root.parents[1]/"web"
    def legacy(r):
        u=urlsplit(r.request.url)
        if u.hostname=="lama.test":
            path=(web/(u.path.strip("/") or "belutmetik.html")).resolve()
            if path.is_relative_to(web) and path.is_file():
                return r.fulfill(path=path)
        if u.hostname=="api.sdn05tekarang.sch.id":
            b=r.request.post_data_json if r.request.method=="POST" else {}
            b=b or {}
            action=b.get("action")
            if action=="admin_list" and b.get("tabel")=="berita":
                generation[0]+=1
                row=dict(id="uji",judul="Berita awal",isi="Isi awal",status="Draf",kategori="Kegiatan Sekolah",versi="versi-"+str(generation[0]))
                return r.fulfill(headers={"Access-Control-Allow-Origin":"*"},json=dict(ok=True,data=[row]))
            if action=="admin_simpan_berita":
                requests.append(b)
                return r.fulfill(headers={"Access-Control-Allow-Origin":"*"},json=dict(ok=False,kode="KONFLIK_VERSI",error="Data berubah. Muat ulang."))
            return r.fulfill(headers={"Access-Control-Allow-Origin":"*"},json=dict(ok=True,data=[],mode="buka",profil=dict(superAdmin=True,pribadi=False,nama="Super Admin",aplikasi=[],peran=["Super Admin"])))
        r.abort()
    old.route("**/*",legacy)
    old.add_init_script("sessionStorage.sdn05_admin_session='uji'")
    old.goto("https://lama.test/belutmetik.html")
    expect(old.locator("#tb-berita").get_by_text("Ubah",exact=True)).to_be_visible()
    old.locator("#tb-berita").get_by_text("Ubah",exact=True).click()
    original="versi-"+str(generation[0])
    old.fill("#b-judul","Judul draf lokal")
    old.fill("#b-isi","Isi draf lokal")
    old.locator("#muat-berita").click()
    expect(old.locator("#tb-berita").get_by_text("Ubah",exact=True)).to_be_visible()
    assert original!="versi-"+str(generation[0])
    old.locator("#btn-terbit-berita").click()
    expect(old.locator("#pesan-berita")).to_contain_text("Data berubah")
    expect(old.locator("#b-judul")).to_have_value("Judul draf lokal")
    expect(old.locator("#b-isi")).to_have_value("Isi draf lokal")
    expect(old.locator("#btn-terbit-berita")).to_be_enabled()
    assert requests[-1]["versi"]==original
    old.close()
    browser.close()
