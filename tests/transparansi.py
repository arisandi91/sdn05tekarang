import sys
from pathlib import Path
from shutil import which
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

web = Path(__file__).resolve().parents[1] / "web"
def respond(route):
    url = urlsplit(route.request.url)
    if url.hostname == "portal.test":
        if url.path == "/tailwind-portal.css":
            return route.fulfill(path=sys.argv[1])
        p = (web / url.path.strip("/")).resolve()
        if p.is_relative_to(web) and p.is_file():
            return route.fulfill(path=p)
    if url.query == "action=transparansi":
        return route.fulfill(headers={"Access-Control-Allow-Origin": "*"}, json={"ok": True, "data": [
            dict(scope="bos", sumber="BOS Reguler", tahun=2026, versi=2, ms=1,
                 pagu=123456789, penerimaan=dict(total=120000000,rincian=[dict(tanggal='2026-01-15',tahap=1,nominal=120000000)]), realisasi=0,sisa=123456789,
                 bulan=[dict(bulan=i,realisasi=0 if i==1 else None) for i in range(1,13)]),
            dict(scope="skm",tahun=2026,periode="2026-S1",versi=1,ms=2,indeks=80,mutu="B",jumlah=10,rata=[3.2]*9),
            dict(scope="mutu",tahun=2025,versi=3,ms=2,indikator=[dict(nama=n,sekarang=dict(nilai=70,satuan="persen"),sebelumnya=dict(nilai=60,satuan="persen")) for n in ["Literasi","Numerasi","Karakter","Kualitas pembelajaran","Iklim keamanan","Iklim kebinekaan"]],belumTersedia=[])
        ]})
    route.abort()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(service_workers="block")
    page.route("**/*",respond)
    page.goto("https://portal.test/transparansi.html")
    expect(page.locator('article')).to_have_count(3)
    expect(page.locator('.trans-bos')).to_contain_text('Rp120.000.000')
    page.locator("article .trans-detail button").first.click()
    expect(page.locator("article .trans-detail-body").first).to_contain_text("Januari — Rp0")
    expect(page.locator("article .trans-detail-body").first).to_contain_text("Februari — Belum tersedia")
    expect(page.locator("article").filter(has_text="2026-S1")).to_contain_text("IKM 80")
    for w in [390,768,1024,1366]:
        page.set_viewport_size(dict(width=w,height=844 if w==390 else 800))
        sizes=page.locator(".trans-bos .trans-metric").evaluate_all("es=>es.map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height]})")
        assert all(abs(x[0]-sizes[0][0])<1 and abs(x[1]-sizes[0][1])<1 for x in sizes), (w,sizes)
        assert page.locator(".trans-bos .trans-metric strong").evaluate_all("""es=>es.every(e=>{if(!e.textContent.startsWith('Rp'))return true;const r=document.createRange();r.selectNodeContents(e);return r.getClientRects().length===1})"""), w
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), w
        assert len(page.locator(".trans-indikator").evaluate("e=>getComputedStyle(e).gridTemplateColumns.split(' ')")) == (3 if w>=800 else 2)
        assert float(page.locator("main h1").evaluate("e=>getComputedStyle(e).fontSize").removesuffix("px")) <= 32
    assert "Versi " not in page.locator("#laporan").inner_text()
    page.select_option("#tahun","2025")
    expect(page.locator('article')).to_have_count(1)
    browser.close()
