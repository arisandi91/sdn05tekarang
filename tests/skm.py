from pathlib import Path
from shutil import which
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]/"dist"/"layanan"
def respond(r):
    url=urlsplit(r.request.url)
    if url.hostname=="tes.test":
        path=(root/url.path.strip("/")).resolve()
        if path.is_relative_to(root) and path.is_file():
            return r.fulfill(path=path)
    if url.hostname=="challenges.cloudflare.com":
        return r.fulfill(content_type="application/javascript",body="window.turnstile={render:()=>1,getResponse:()=>'uji'}")
    if url.hostname=="api.sdn05tekarang.sch.id":
        if r.request.method=="POST":
            assert r.request.post_data_json['nilai']==[4]*9
        return r.fulfill(headers={"Access-Control-Allow-Origin":"*"},json=dict(ok=True,aktif=aktif,data=[],sitekey="uji",katalog=[dict(id=i,nama="Layanan "+str(i),disahkan=i<5,produk="Uji",waktu="Uji",biaya="Gratis",persyaratan="Uji",alur="Uji",nomor="Uji",tanggal="2026-01-05") for i in range(10)]))
    r.abort()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which("chromium"))
    page=browser.new_page(viewport={"width":390,"height":800},service_workers="block")
    page.set_default_timeout(3000)
    page.route("**/*",respond)
    aktif=False
    page.goto("https://tes.test/index.html")
    expect(page.locator("#pesan")).to_have_text("Survei belum dibuka.")
    expect(page.locator("form")).to_have_count(0)
    aktif=True
    page.reload()
    expect(page.locator("#standar [data-layanan]")).to_have_count(10)
    expect(page.locator("select option")).to_have_count(11)
    page.select_option("select","9")
    expect(page.locator("fieldset")).to_have_count(9)
    for i in range(9):
        page.check(f'input[name=u{i}][value="4"]')
    page.get_by_role("button",name="Kirim jawaban").click()
    expect(page.locator("#pesan")).to_contain_text("telah diterima")
    browser.close()
