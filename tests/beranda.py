"""Uji beranda lokal dengan seluruh jaringan dicegat."""
import sys
from collections import Counter
from pathlib import Path
from shutil import which
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright

WEB = Path(__file__).resolve().parents[1] / "web"
calls = Counter()
audit_portal = False


def respond(route):
    url = urlsplit(route.request.url)
    if url.hostname == "portal.test":
        if url.path == "/tailwind-portal.css":
            return route.fulfill(path=sys.argv[1])
        path = (WEB / (url.path.strip("/") or "index.html")).resolve()
        if path.is_relative_to(WEB) and path.is_file():
            return route.fulfill(path=path)
    if url.hostname == "sdn05-api.arisandi91.workers.dev":
        if parse_qs(url.query).get("action") == ["tema_css"]:
            return route.fulfill(content_type="text/css", body="/* tema bawaan */")
        action = parse_qs(url.query).get("action", [""])[0]
        assert route.request.method == "GET"
        calls[action] += 1
        slides = [dict(judul=t, gambar="/gedung.webp") for t in ("Satu", "Dua")]
        data = slides if action == "slider_list" else {"profil": None, "visiMisi": None} if action == "data_portal" else []
        if action == "berita_list":
            if not audit_portal:
                assert parse_qs(url.query)["limit"] == ["3"]
            data = [dict(judul="Berita uji", isi="Isi uji", tanggal="2026-01-01")]
        return route.fulfill(
            json=dict(ok=True, data=data) if action else [dict(nama='Aplikasi Uji',url='https://contoh.invalid/',kategori='Pembelajaran',ikon='rapor')],
            headers={"Access-Control-Allow-Origin": "*"},
        )
    route.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(reduced_motion="reduce", service_workers="block")
    page.route("**/*", respond)
    errors = []
    page.on("pageerror", lambda error: errors.append(error))
    title = page.locator("#hero-judul")
    link = page.locator(".school-welcome a")
    for width in (1366, 768, 390):
        page.set_viewport_size(dict(width=width, height=850))
        page.goto("http://portal.test/")
        expect(title).to_have_text("Satu")
        assert 26 <= float(title.evaluate("e=>getComputedStyle(e).fontSize").removesuffix("px")) <= 32
        expect(page.locator("#slide-pause")).to_have_attribute("aria-label", "Lanjutkan tayangan foto")
        page.locator("#slide-next").click()
        expect(title).to_have_text("Dua")
        page.locator("#slide-prev").press("Enter")
        expect(title).to_have_text("Satu")
        expect(page.locator("#wadah-berita-beranda article")).to_contain_text("Berita uji")
        footer=page.locator("[data-aplikasi-footer]")
        expect(footer).to_be_visible()
        footer.click()
        dropdown=page.locator('[data-aplikasi-menu="desktop"]' if width>=1100 else '[data-aplikasi-menu="mobile"]')
        expect(dropdown.get_by_text("Aplikasi Uji",exact=True)).to_be_visible()
        expect(dropdown.locator("a svg")).to_have_count(1)
        assert page.evaluate("document.documentElement.scrollWidth") <= width
        style = page.add_style_tag(content=":root{--warna-utama:#004488;--font-tema:monospace}")
        expect(link).to_have_css("background-color", "rgb(0, 68, 136)")
        expect(title).to_have_css("font-family", "monospace")
        style.evaluate("node => node.remove()")
        expect(link).to_have_css("background-color", "rgb(185, 28, 28)")
        expect(title).to_have_css("font-family", "Inter, system-ui, sans-serif")
    assert not errors, errors
    assert calls == {"": 1, "slider_list": 1, "berita_list": 1, "kalender_list": 1, "pengumuman_list": 1, "data_portal": 1}, calls
    audit_portal = True
    for width in (1366,768,390):
        page.set_viewport_size(dict(width=width,height=768))
        for route in ("profil","berita","pengumuman","kalender","layanan","transparansi","kontak"):
            page.goto("http://portal.test/"+route+".html")
            heading=page.locator("main h1").first
            expect(heading).to_be_visible()
            assert 26 <= float(heading.evaluate("e=>getComputedStyle(e).fontSize").removesuffix("px")) <= 32, (route,width)
            overflow=page.evaluate("""() => Array.from(document.querySelectorAll('body *')).map(e=>({tag:e.tagName,id:e.id,cls:String(e.className).slice(0,100),right:Math.round(e.getBoundingClientRect().right)})).filter(x=>x.right>innerWidth+1).slice(0,15)""")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (route,width,overflow)
    print("Portal: delapan halaman, tiga lebar layar")
    browser.close()
