"""Jalankan setelah build-rilis.sh. Seluruh permintaan dicegat secara lokal."""

import argparse
import json
import math
import subprocess
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import Error, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument(
    "--migrasi", action="store_true", help="Uji panel lama dan salinan CSS saat portal tidak tersedia"
)
migrasi = parser.parse_args().migrasi
root = Path(__file__).resolve().parents[1] / "dist"
apps = ["belutmetik", "bmd", "surat", "humas", "layanan", "bos", "mutu"]
theme = subprocess.check_output(
    [
        "node",
        "--input-type=module",
        "-e",
        """
import {cssTema,bawaan} from './worker/tema.mjs';
console.log(cssTema({...bawaan,utama:'#164e63',gelap:'#083344',radius:16},'aplikasi')+cssTema(bawaan))
""",
    ],
    text=True,
)
errors = []


def route(r):
    u = urlsplit(r.request.url)
    headers = {"Access-Control-Allow-Origin": "*"}
    if migrasi and u.hostname == "challenges.cloudflare.com":
        return r.fulfill(content_type="application/javascript", body="window.turnstile={render:()=>1}")
    if u.hostname == "sdn05-api.arisandi91.workers.dev":
        if migrasi and u.query == "action=skm_info":
            return r.fulfill(headers=headers, json={"ok": True, "aktif": True, "sitekey": "uji", "data": []})
        if "tema_css" in u.query:
            return r.fulfill(body=theme, content_type="text/css", headers=headers)
        if r.request.method == "POST" and (r.request.post_data or "").startswith("{"):
            payload = json.loads(r.request.post_data)
            if payload.get("tabel") == "ringkasan" and payload.get("scope") == "humas":
                return r.fulfill(
                    headers=headers,
                    json={"ok": True, "data": {"berita": 12, "pengumuman": 2, "kalender": 0, "slider": 3}},
                )
        return r.fulfill(
            headers=headers,
            json={
                "ok": True,
                "profil": {
                    "superAdmin": True,
                    "pribadi": False,
                    "nama": "Super Admin",
                    "izin": 1,
                    "peran": ["Super Admin"],
                    "aplikasi": [
                        {"kode": k, "nama": k.title(), "url": "https://" + k + ".test"} for k in apps
                    ],
                },
                "akun": 3,
                "aduan": 2,
                "aplikasi": [{"scope": "mutu", "versi": 0, "sesi": 1}],
                "barang": [],
                "rev": 0,
                "ttd": {"pegawai": []},
                "data": [],
                "rows": [],
                "n": 0,
                "versi": 0,
                "mode": "buka",
                "pengaturan": {},
                "agendaMasuk": [],
                "agendaKeluar": [],
                "arsipDigital": [],
                "pegawai": [],
                "kamus": [],
            },
        )
    app = (
        u.hostname.split(".")[0]
        if u.hostname.endswith(".test")
        else "web"
        if u.hostname == "sdn05tekarang.sch.id"
        else ""
    )
    if app:
        f = (root / app / (u.path.strip("/") or "index.html")).resolve()
        if f.is_relative_to(root) and f.is_file():
            return r.fulfill(path=f, headers=headers)
    r.abort()


def check(label):
    issue = page.evaluate("""()=>{
    const w=document.documentElement.clientWidth;
    return document.documentElement.scrollWidth>w+1 ?
      [...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>w+1)
      .slice(0,3).map(e=>e.tagName+'#'+e.id+'.'+e.className).join(',')||'body':''}""")
    if issue:
        errors.append((label, issue))


def style(sel):
    return page.locator(sel).first.evaluate("""e=>{let s=getComputedStyle(e);
        return [s.height,s.fontFamily,s.fontSize,s.borderRadius,s.backgroundColor,s.color]}""")


with sync_playwright() as p:
    for width, scale in [(1366, 1.25), (390, 1), (1366, 1), (768, 1)]:
        profile = TemporaryDirectory()
        folder = Path(profile.name) / "Default"
        folder.mkdir()
        # Chromium menyimpan tingkat zum dalam skala logaritmik.
        (folder / "Preferences").write_text(
            json.dumps({"partition": {"default_zoom_level": {"x": math.log(scale, 1.2)}}})
        )
        browser = p.chromium.launch_persistent_context(
            profile.name,
            executable_path=which("chromium"),
            viewport={"width": width, "height": 880},
            service_workers="block",
        )
        page = browser.new_page()
        baseline = None
        page.route("**/*", route)
        page.on("pageerror", lambda e, tab=page: errors.append((tab.url, str(e)[:120])))
        page.set_default_timeout(8000)
        if migrasi:
            app = "SKM aktif"
            page.goto("https://layanan.test/")
            page.locator("form button:enabled").wait_for()
            assert page.locator("form fieldset").count() == 9
            radio = page.locator("input[type=radio]").first
            radio.check()
            assert radio.evaluate("e=>getComputedStyle(e).accentColor") == "rgb(22, 78, 99)"
            assert style("form button")[4:] == ["rgb(22, 78, 99)", "rgb(255, 255, 255)"]
            check(app)
            print(width, scale, app, flush=True)
            app = "belutmetik-lama"
            page.goto("https://web.test/belutmetik.html")
            page.evaluate("sessionStorage.sdn05_admin_session='uji'")
            page.reload()
            page.locator(".pn-masuk").wait_for(state="hidden")
            menu = page.locator(".pn-menu button")
            assert menu.count() == 11
            for button in menu.all():
                if not page.locator(".pn-sisi").is_visible():
                    page.locator(".pn-ikon").click()
                button.click()
                check(button.inner_text())
                assert page.locator(".panel-tab:visible").count() == 1
            print(width, scale, app, menu.count(), flush=True)
            if width == 768:
                # Uji hasil build sungguhan: CSS pusat gagal, kosong, atau lama.
                for mode in ("gagal", "kosong", "lama"):
                    def pusat(r):
                        if mode == "gagal":
                            return r.abort()
                        return r.fulfill(content_type="text/css", body="" if mode == "kosong" else ":root{--panel-radius:10px}")
                    page.route("https://sdn05tekarang.sch.id/*.css*", pusat)
                    for app in apps:
                        page.goto("https://" + app + ".test/" + ("petugas.html" if app == "layanan" else ""))
                        page.locator(".pn-masuk:visible").wait_for()
                        page.wait_for_function("""()=>['tema-bersama.css','panel-ui.css'].every(name=>
                            [...document.styleSheets].some(s=>s.href&&new URL(s.href).origin===location.origin&&new URL(s.href).pathname==='/'+name))""")
                        assert page.locator(".pn-masuk").evaluate("e=>getComputedStyle(e).display") == "grid", (app, mode)
                        assert page.locator(".pn-merek img").bounding_box()["width"] <= 140, (app, mode)
                        assert page.locator(".pn-form input[type=password]").bounding_box()["height"] >= 40, (app, mode)
                        assert style(".pn-form button")[4] == "rgb(22, 78, 99)", (app, mode)
                        check(app + " CSS pusat " + mode)
                        print(app, "CSS cadangan", mode, flush=True)
                    page.unroute("https://sdn05tekarang.sch.id/*.css*", pusat)
            browser.close()
            profile.cleanup()
            continue
        for app in apps:
            try:
                page.goto("https://" + app + ".test/" + ("petugas.html" if app == "layanan" else ""))
                page.locator(".pn-masuk:visible").wait_for()
                check(app + " login")
                assert page.locator(".pn-merek img").evaluate("e=>e.naturalWidth>0"), "logo"
                login = style(".pn-form input[type=password]"), style(".pn-form button")
                key = {"belutmetik": "sdn05_admin_session", "surat": "esurat_session_sdn05tekarang"}.get(
                    app, app + "_session"
                )
                page.evaluate("key=>sessionStorage.setItem(key,'uji')", key)
                page.reload()
                page.locator(".pn-masuk").wait_for(state="hidden")
                page.locator(".pn-menu button").first.wait_for(state="attached")
                page.locator(".pn-profil-btn").click()
                page.locator(".pn-buka-profil").click()
                page.locator("dialog.pn-profil:visible").wait_for()
                check(app + " profil")
                page.keyboard.press("Escape")
                menu = page.locator(".pn-menu button")
                assert page.evaluate("devicePixelRatio") == scale, "zoom"
                assert page.locator(".pn-atas").bounding_box()["height"] <= 117, "header"
                signature = login, style(".pn-atas")[1:], style(".pn-sisi")[4]
                if not baseline:
                    baseline = signature
                if signature != baseline:
                    errors.append((app, signature))
                assert login[1][4:] == ["rgb(22, 78, 99)", "rgb(255, 255, 255)"], login
                seen = []
                for i in range(menu.count()):
                    b = menu.nth(i)
                    if not page.locator(".pn-sisi").is_visible():
                        page.locator(".pn-ikon").click()
                    if not b.is_visible():
                        continue
                    if not i:
                        btn = style(".pn-menu button")
                        assert btn[2:4] == ["14px", "16px"], btn
                    label = app + " " + b.inner_text()
                    b.click()
                    page.wait_for_timeout(65)
                    if not b.evaluate("e=>e.matches('.aktif,.on,.bg-tema')"):
                        errors.append((label, "menu aktif"))
                    if app == "humas" and i == 0:
                        page.locator(".pusat-metrik-kartu").first.wait_for()
                        assert page.locator(".pusat-metrik-kartu strong").all_text_contents() == [
                            "12",
                            "2",
                            "0",
                            "3",
                        ]
                    seen.append(label)
                    check(label)
                    if app == "humas" and page.get_by_text("Tambah", exact=True).count():
                        page.get_by_text("Tambah", exact=True).first.click()
                        page.locator(".pn-isi form label").first.evaluate(
                            "e=>e.prepend('Keterangan panjang '.repeat(16))"
                        )
                        check(label + " formulir")
                    assert page.locator(".pn-isi").inner_text().strip(), label
                print(width, scale, app, len(seen), style(".pn-atas")[0], flush=True)
                assert len(seen) == menu.count() and seen, seen
                # Latih komponen yang baru muncul saat ada data tanpa mutasi API.
                page.evaluate("""()=>{
                  const box=document.createElement('article')
                  box.id='uji-komponen'
                  box.innerHTML='<button class="a">Simpan</button><button class="k">Batal</button><button class="btn-hapus">Hapus</button><label>Nama <input></label><label><input type="checkbox"> Aktif</label>'
                  box.innerHTML+='<div class="sc"><table><thead><tr><th>Nama</th><th>Uraian</th></tr></thead><tbody>'+ '<tr><td>Nama</td><td>'+ 'Keterangan'.repeat(55)+'</td></tr>'+ '<tr><td>Uji</td><td>Isi</td></tr>'.repeat(11)+'</tbody></table></div>'
                  document.querySelector('.pn-isi').prepend(box)
                }""")
                # Ukur keadaan normal, bukan hover dari klik menu sebelumnya.
                page.mouse.move(0, 0)
                page.wait_for_function("()=>!document.querySelector('#uji-komponen .k').matches(':hover')")
                actions = [style("#uji-komponen ." + x)[4:] for x in ["a", "k", "btn-hapus"]]
                assert actions == [
                    ["rgb(22, 78, 99)", "rgb(255, 255, 255)"],
                    ["rgb(255, 255, 255)", "rgb(51, 65, 85)"],
                    ["rgb(255, 255, 255)", "rgb(153, 27, 27)"],
                ], actions
                assert style("#uji-komponen input")[0] == "44px", style("#uji-komponen input")
                page.locator("#uji-komponen .pn-page-nav button").last.click()
                assert page.locator("#uji-komponen tbody tr:visible").count() == 2, "paginasi"
                check(app + " aksi")
                page.locator("#uji-komponen").evaluate("e=>e.remove()")
                if app in ("bmd", "surat"):
                    page.evaluate("tampilPemantau({Barang: 17})")
                    assert page.locator("#pn-laporan").is_visible()
                    assert not page.locator(".pn-sisi").is_visible()
                page.add_style_tag(content=theme.replace("#164e63", "#312e81"))
                assert style(".pn-pita")[4] == "rgb(49, 46, 129)", "tema"
            except (AssertionError, Error) as e:
                errors.append((app, str(e)[:300]))
                print(errors[-1], flush=True)
        for f in sorted((root / "web").glob("*.html")) + [root / "layanan/index.html"]:
            app = f.name
            page.goto("https://" + f.parent.name + ".test/" + f.name)
            check(app)
            if app == "index.html":
                expected = "#164e63" if f.parent.name == "layanan" else "#b91c1c"
                assert (
                    page.evaluate(
                        "getComputedStyle(document.documentElement).getPropertyValue('--warna-utama').trim()"
                    )
                    == expected
                )
        print("Temuan", width, scale, errors, flush=True)
        page.close()
        browser.close()
        profile.cleanup()
assert not errors, errors
