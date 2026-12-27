"""Regresi formulir publik dengan API dan Turnstile sintetis, tanpa jaringan produksi."""
from pathlib import Path
from urllib.parse import urlsplit
from shutil import which
from playwright.sync_api import sync_playwright, expect
web=Path(__file__).resolve().parents[1]/"web"
requests=[]
ticket="ADU-20261227-0123456789ABCDEF"
def route(r):
    u=urlsplit(r.request.url)
    if u.hostname=="portal.test":
        path=(web/(u.path.strip("/") or "pengaduan.html")).resolve()
        if path.is_relative_to(web) and path.is_file(): return r.fulfill(path=path)
    if u.hostname=="challenges.cloudflare.com":
        return r.fulfill(content_type="application/javascript",body="window.turnstile={render:(e,c)=>{e.dataset.mock=c.action;return 1},getResponse:()=>window.token||'',reset:()=>{window.token=''}}")
    if u.hostname=="sdn05-api.arisandi91.workers.dev":
        h={"Access-Control-Allow-Origin":"*"}
        if u.query=="action=turnstile_config":return r.fulfill(headers=h,json={"sitekey":"uji"})
        if r.request.method=="POST":
            d=r.request.post_data_json
            requests.append(d)
            if d["action"]=="simpan":
                return r.fulfill(headers=h,json={"ok":len(requests)>1,"error":"Simulasi respons hilang","tiket":ticket,"email_terkirim":False})
            if d["action"]=="lacak":return r.fulfill(headers=h,json={"ok":True,"data":{"tiket":ticket,"status":"Diterima","kategori":"Lainnya","tanggapan":"Jawaban uji"}})
    return r.abort()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=which("chromium"))
    page=browser.new_page(viewport={"width":390,"height":844},service_workers="block")
    page.route("**/*",route)
    page.goto("https://portal.test/pengaduan.html")
    expect(page.locator("#verifikasi-layanan")).to_have_attribute("data-mock","layanan_simpan")
    page.select_option("#kategori","Lainnya")
    page.fill("#nama","Uji")
    page.fill("#kontak","uji@example.invalid")
    page.fill("#isi","Data sintetis")
    page.click("#btn-kirim")
    expect(page.locator("#pesan")).to_contain_text("verifikasi keamanan")
    assert not requests
    page.evaluate("window.token='uji-1'")
    page.click("#btn-kirim")
    expect(page.locator("#pesan")).to_contain_text("Simulasi respons hilang")
    page.evaluate("window.token='uji-2'")
    page.click("#btn-kirim")
    expect(page.locator("#tampil-tiket")).to_have_text(ticket)
    assert len(requests)==2 and requests[0]["permintaan"]==requests[1]["permintaan"]
    assert requests[0]["turnstile"]=="uji-1" and requests[1]["turnstile"]=="uji-2"
    expect(page.locator("#ket-kontak")).not_to_contain_text("dikirim otomatis")
    page.click("#link-lacak")
    expect(page.locator("#verifikasi-layanan")).to_have_attribute("data-mock","layanan_lacak")
    expect(page.locator("#tiket")).to_have_value(ticket)
    assert len(requests)==2
    page.evaluate("window.token='uji-3'")
    page.click("#btn-cari")
    expect(page.locator("#h-tanggapan")).to_have_text("Jawaban uji")
    assert requests[-1]["action"]=="lacak" and requests[-1]["tiket"]==ticket
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    browser.close()
    print("Formulir publik: verifikasi, retry idempoten, status email, pelacakan dan lebar HP lulus.")
