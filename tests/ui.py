"""Jalankan setelah build-rilis.sh. Seluruh permintaan dicegat secara lokal."""

import argparse
import json
import math
import os
import subprocess
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import Error, expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument(
    "--migrasi", action="store_true", help="Uji panel lama dan salinan CSS saat portal tidak tersedia"
)
migrasi = parser.parse_args().migrasi
root = Path(__file__).resolve().parents[1] / "dist"
apps = ["belutmetik", "bmd", "surat", "humas", "layanan", "bos", "mutu"]
default_theme = {
    "utama": "#b91c1c", "gelap": "#991b1b", "pekat": "#450a0a",
    "lembut": "#fef2f2", "garis": "#fecaca", "aksen": "#d4a72c",
    "latar": "#f8fafc", "font": "Inter", "radius": 10,
}
blue_theme = {**default_theme, "utama": "#164e63", "gelap": "#083344", "radius": 16}
theme_state = {
    "website": {"versi": 0, "tema": default_theme.copy()},
    "aplikasi": {"versi": 0, "tema": blue_theme.copy()},
}
theme_saves = []


def render_theme():
    return subprocess.check_output(
        ["node", "--input-type=module", "-e", """
import {cssTema,validasiTema} from './worker/tema.mjs';
import {readFileSync} from 'node:fs';
const state=JSON.parse(readFileSync(0,'utf8'));
for(const {tema} of Object.values(state)) if(!validasiTema(tema)) throw Error('Tema uji tidak valid');
console.log(Object.entries(state).map(([scope,{tema}])=>cssTema(tema,scope)).join('\\n'));
"""],
        input=json.dumps(theme_state), text=True,
    )


theme = render_theme()
errors = []
preview = Path(os.environ['SDN_PREVIEW_DIR']) if os.environ.get('SDN_PREVIEW_DIR') else None


def screenshot(app, name, width, scale):
    if not preview or scale != 1 or width not in (390, 1366):
        return
    preview.mkdir(parents=True, exist_ok=True)
    page.evaluate('window.scrollTo(0,0)')
    page.mouse.move(0, 0)
    node = page.add_style_tag(content=theme.replace('#164e63','#b91c1c').replace('#083344','#991b1b').replace('--panel-radius:16px','--panel-radius:10px').replace('--panel-radius-kartu:18px','--panel-radius-kartu:12px'))
    try:
        page.screenshot(path=str(preview / f'{app}-{name}-{width}.png'), animations='disabled', full_page=False)
    finally:
        node.evaluate('(e)=>e.remove()')


def route(r):
    global theme
    u = urlsplit(r.request.url)
    headers = {"Access-Control-Allow-Origin": "*"}
    if migrasi and u.hostname == "challenges.cloudflare.com":
        return r.fulfill(content_type="application/javascript", body="window.turnstile={render:()=>1}")
    if u.hostname == "api.sdn05tekarang.sch.id":
        if migrasi and u.query == "action=skm_info":
            return r.fulfill(headers=headers, json={"ok": True, "aktif": True, "sitekey": "uji", "data": []})
        if "tema_css" in u.query:
            return r.fulfill(body=theme, content_type="text/css", headers=headers)
        if r.request.method == "POST" and (r.request.post_data or "").startswith("{"):
            payload = json.loads(r.request.post_data)
            if payload.get("action")=="visi_misi_baca":
                return r.fulfill(headers=headers,json={"ok":True,"versi":0,"data":None,"terbit":False})
            if payload.get("action")=="laporan_baca" and payload.get("scope")=="bos":
                return r.fulfill(headers=headers,json={"ok":True,"versi":6,"ringkasan":{"pagu":123456789,"penerimaan":{"total":120000000,"rincian":[{"tanggal":str(payload["tahun"])+"-01-15","tahap":1,"nominal":120000000}]},"realisasi":100000000,"sisa":23456789,"bulan":[{"bulan":i,"realisasi":100000000 if i==1 else None} for i in range(1,13)]}})
            if payload.get("action") in ("admin_tema_baca", "admin_tema_simpan"):
                scope = payload.get("scope")
                if scope not in theme_state or not payload.get("password"):
                    return r.fulfill(headers=headers, json={"ok": False, "error": "Akses fixture ditolak"})
                state = theme_state[scope]
                if payload["action"] == "admin_tema_simpan":
                    if (payload.get("versi") != state["versi"] or payload.get("konfirmasi") is not True
                            or len(payload.get("permintaan", "")) != 36):
                        return r.fulfill(headers=headers, json={"ok": False, "error": "Kontrak simpan tidak valid"})
                    state["tema"] = payload["tema"]
                    state["versi"] += 1
                    theme = render_theme()
                    theme_saves.append((scope, state["versi"], state["tema"].copy()))
                return r.fulfill(headers=headers, json={"ok": True, "scope": scope, **state})
            if preview and payload.get("scope") == "humas" and payload.get("tabel") == "berita" and payload.get("action") == "operasi_baca":
                rows = [
                    {"id": "uji-1", "judul": "Kegiatan literasi pagi", "status": "Terbit", "tanggal": "2026-12-20", "isi": "Siswa mengikuti kegiatan membaca bersama sebelum pembelajaran.", "versi": "uji"},
                    {"id": "uji-2", "judul": "Persiapan semester baru", "status": "Draf", "tanggal": "2026-12-22", "isi": "Koordinasi guru untuk kegiatan awal semester.", "versi": "uji"},
                    {"id": "uji-3", "judul": "Gotong royong lingkungan sekolah", "status": "Terbit", "tanggal": "2026-12-24", "isi": "Warga sekolah menjaga kebersihan lingkungan.", "versi": "uji"},
                ]
                return r.fulfill(headers=headers, json={"ok": True, "rows": rows, "n": len(rows)})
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
                "admin": 1,
                "aduan": 2,
                "aplikasi": ([{"scope": "esurat" if k == "surat" else k, "versi": 0, "sesi": i % 3, "ms": 1798354800000} for i,k in enumerate(apps[1:])] if preview else [{"scope": "mutu", "versi": 0, "sesi": 1}]),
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
    geometry=page.evaluate("""()=>{
      const masalah=[];
      for(const g of document.querySelectorAll('.pn-kpi-grid,.pn-month-grid,.pn-bos-bulan,.pusat-metrik,.trans-bos .trans-metrics,#angka')){
        if(!g.getClientRects().length||getComputedStyle(g).display!=='grid')continue;
        const cells=[...g.children].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect());
        const b=g.getBoundingClientRect();
        for(const x of cells){
          if(x.left<b.left-1||x.right>b.right+1)masalah.push(g.className+': kartu melampaui grid');
          for(const y of cells){if(x===y)continue;
            if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>1&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>1)masalah.push(g.className+': kartu bertumpang tindih');
            if(Math.abs(x.top-y.top)<1&&(Math.abs(x.width-y.width)>1||Math.abs(x.height-y.height)>1))masalah.push(g.className+': kartu tidak seimbang');
          }
        }
      }
      for(const e of document.querySelectorAll('.pn-kpi>strong,.trans-bos .trans-metric strong,#angka .aset-kartu>b')){
        if(!e.getClientRects().length||!/^Rp\\s?[\\d.]+$/.test(e.textContent)||e.textContent.replace(/\\D/g,'').length>9)continue;
        const r=document.createRange();r.selectNodeContents(e);if(r.getClientRects().length>1)masalah.push('Nominal terpecah: '+e.textContent);
      }
      return [...new Set(masalah)];
    }""")
    if geometry:
        errors.append((label, geometry))


def style(sel):
    return page.locator(sel).first.evaluate("""e=>{let s=getComputedStyle(e);
        return [s.height,s.fontFamily,s.fontSize,s.borderRadius,s.backgroundColor,s.color]}""")


def assert_actions(label, primary, selector=".pn-isi button[data-aksi]:visible"):
    rows = page.locator(selector).evaluate_all("""es=>es.map(e=>{
        const s=getComputedStyle(e);
        return {role:e.dataset.aksi, name:e.textContent.trim(), height:e.getBoundingClientRect().height,
            font:s.fontSize, radius:s.borderRadius, padding:s.padding, bg:s.backgroundColor, fg:s.color}
    })""")
    for row in rows:
        expected = {
            "utama": (primary, "rgb(255, 255, 255)"),
            "sekunder": ("rgb(255, 255, 255)", "rgb(51, 65, 85)"),
            "pendukung": ("rgb(255, 255, 255)", "rgb(51, 65, 85)"),
            "hapus": ("rgb(255, 255, 255)", "rgb(153, 27, 27)"),
        }[row["role"]]
        assert (row["bg"], row["fg"]) == expected, (label, row, expected)
        assert row["height"] >= 43.5 and row["font"] == "14px", (label, row)


def tema_editor(scope, values=None):
    page.goto("https://belutmetik.test/")
    page.evaluate("sessionStorage.sdn05_admin_session='uji'")
    page.reload()
    page.locator(".pn-masuk").wait_for(state="hidden")
    if not page.locator(".pn-sisi").is_visible():
        page.locator(".pn-ikon").click()
    page.locator('.pn-menu [data-tab="tab-sandi"]').click()
    select = page.locator("#tema-cakupan")
    if select.input_value() != scope:
        select.select_option(scope)
    else:
        page.locator("#tema-muat").click()
    form = page.locator("#tema-form")
    form.wait_for()
    assert form.locator('[name="utama"]').input_value() == theme_state[scope]["tema"]["utama"]
    if values is None:
        form.get_by_text("Pratinjau tema awal", exact=True).click()
        values = default_theme
    else:
        for k, v in values.items():
            form.locator('[name="' + k + '"]').fill(str(v))
    expected = "rgb(" + ", ".join(str(int(values["utama"][i:i+2], 16)) for i in (1, 3, 5)) + ")"
    assert style(".pn-contoh-tombol")[4] == expected, "pratinjau tema"
    app_color = "rgb(" + ", ".join(str(int(theme_state["aplikasi"]["tema"]["utama"][i:i+2], 16))
                                    for i in (1, 3, 5)) + ")"
    page.mouse.move(0, 0)
    assert_actions("editor " + scope, app_color, "#tema-form button[data-aksi]:visible")
    before = len(theme_saves)
    page.once("dialog", lambda d: d.accept())
    form.locator('button[data-aksi="utama"]').click()
    page.wait_for_function("()=>document.querySelector('#tema-pesan').textContent.includes('diterbitkan')")
    assert len(theme_saves) == before + 1 and theme_saves[-1][0] == scope
    assert theme_state[scope]["tema"]["utama"] == values["utama"]


def test_theme_editor():
    # UI nyata -> POST mock berversi -> CSS dari worker/tema.mjs -> muat ulang.
    tema_editor("aplikasi")
    for app in apps:
        page.goto("https://" + app + ".test/" + ("petugas.html" if app == "layanan" else ""))
        if app == "belutmetik":
            page.evaluate("sessionStorage.clear()")
            page.reload()
        page.locator(".pn-form button").wait_for()
        assert style(".pn-form button")[4] == "rgb(185, 28, 28)", (app, "tema merah")
    tema_editor("website", {"utama": "#1e40af"})
    page.goto("https://web.test/btu.html")
    assert style("#btn-kirim")[4] == "rgb(30, 64, 175)", "tema website"
    assert style("#hapus-ttd")[4:] == ["rgb(255, 255, 255)", "rgb(153, 27, 27)"], style("#hapus-ttd")
    page.goto("https://bmd.test/")
    page.locator(".pn-form button").wait_for()
    assert style(".pn-form button")[4] == "rgb(185, 28, 28)", "cakupan independen"
    tema_editor("website")
    tema_editor("aplikasi", {"utama": "#164e63", "gelap": "#083344", "radius": 16})
    assert theme_state["website"]["tema"] == default_theme
    assert theme_state["aplikasi"]["tema"] == blue_theme
    page.evaluate("sessionStorage.clear()")
    print("Tema editor: empat simpan aktual dengan konfirmasi, dua cakupan independen, tujuh aplikasi merah, nilai awal dipulihkan", flush=True)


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
            viewport={"width": width, "height": 844 if width==390 else 880},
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
        if width == 1366 and scale == 1.25:
            test_theme_editor()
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
                expect(page.locator("[data-footer-ekosistem]")).to_have_count(1)
                expect(page.locator("[data-footer-kredit]")).to_have_text("Dirancang dan dikembangkan oleh Ari Sandi")
                expect(page.locator("[data-footer-ekosistem]")).to_be_visible()
                page.locator(".pn-menu button").first.wait_for(state="attached")
                page.locator(".pn-profil-btn").click()
                page.locator(".pn-buka-profil").click()
                page.locator("dialog.pn-profil:visible").wait_for()
                check(app + " profil")
                page.mouse.move(0, 0)
                assert_actions(app + " profil", "rgb(22, 78, 99)", ".pn-profil button[data-aksi]:visible")
                page.keyboard.press("Escape")
                menu = page.locator(".pn-menu button")
                assert page.evaluate("devicePixelRatio") == scale, "zoom"
                assert page.locator(".pn-atas").bounding_box()["height"] <= 117, "header"
                pindah = page.locator(".pn-atas .pn-pindah-toggle")
                pindah.wait_for(state="visible")
                assert abs(pindah.bounding_box()["height"] - 44) < 0.5, (app, "tinggi pemilih aplikasi")
                ikon = pindah.locator("svg").bounding_box()
                assert abs(ikon["width"] - 18) < 0.5 and abs(ikon["height"] - 18) < 0.5, (app, ikon)
                if app == "surat":
                    # Regresi: loader api.js lama mengambil panel.js pusat dengan cache berbeda.
                    assert page.evaluate("""()=>{
                        const urls=[...document.scripts].map(s=>s.src).filter(Boolean).map(s=>new URL(s));
                        const panel=urls.filter(u=>u.pathname==='/panel.js');
                        const api=urls.find(u=>u.pathname==='/api.js');
                        const css=[...document.querySelectorAll('link[rel=stylesheet]')].map(e=>new URL(e.href))
                            .find(u=>u.origin===location.origin&&u.pathname==='/panel-ui.css');
                        const v=css?.searchParams.get('v');
                        return !!v&&panel.length===1&&panel[0].origin===location.origin&&
                            panel[0].searchParams.get('v')===v&&api?.searchParams.get('v')?.endsWith('-'+v);
                    }"""), "loader dan CSS Surat berbeda rilis"
                    # CSS pusat tetap menata markup details/summary dari versi cache lama.
                    ukuran = page.evaluate("""()=>{
                        const d=document.createElement('details');d.className='pn-pindah';
                        const s=document.createElement('summary');
                        s.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 3h7v7H3z"/></svg> Aplikasi';
                        d.append(s);document.querySelector('.pn-atas').append(d);
                        const h=s.getBoundingClientRect().height, w=s.querySelector('svg').getBoundingClientRect().width;
                        d.remove();return [h,w];
                    }""")
                    assert all(abs(a-b)<0.5 for a,b in zip(ukuran,[44,18])), ("pemilih lama", ukuran)
                signature = login, style(".pn-atas")[1:], style(".pn-sisi")[4]
                assert signature[2] == "rgb(37, 50, 68)", (app, signature[2])
                assert page.locator(".pn-menu button").first.evaluate("""e=>{
                    const ctx=document.createElement('canvas').getContext('2d');
                    function luminance(color){
                      ctx.fillStyle=color;ctx.fillRect(0,0,1,1);
                      const channels=Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
                      return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];
                    }
                    const s=getComputedStyle(e), parent=getComputedStyle(e.closest('.pn-sisi'));
                    const bg=luminance(s.backgroundColor==='rgba(0, 0, 0, 0)'?parent.backgroundColor:s.backgroundColor);
                    const fg=luminance(s.color);
                    return (Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05)>=4.5;
                }"""), (app, "kontras sidebar")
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
                    if app=="belutmetik" and b.inner_text().strip()=="Log Aktivitas":
                        form=page.locator(".pusat-filter")
                        expect(form).to_be_visible()
                        assert form.bounding_box()["height"] < (260 if width==390 else 160), (label,form.bounding_box())
                    if app=="mutu" and b.inner_text().strip()=="Visi dan Misi":
                        expect(page.locator("textarea[name=misi]")).to_be_visible()
                        assert page.locator("textarea[name=misi]").input_value().strip()
                        assert "Cannot read" not in page.locator(".pn-isi").inner_text()
                    if app=="layanan" and b.inner_text().strip()=="Pengaduan":
                        expect(page.locator(".pn-empty-note")).to_have_text("Belum ada pengaduan.")
                    seen.append(label)
                    page.mouse.move(0, 0)
                    assert_actions(label, "rgb(22, 78, 99)")
                    check(label)
                    if app in ("belutmetik", "humas") and i == 0:
                        page.locator(".pusat-metrik-kartu").first.wait_for()
                        assert page.locator(".pusat-metrik").evaluate("e=>getComputedStyle(e).gridTemplateColumns.split(' ').length") == (2 if width == 390 else (4 if width == 1366 and scale == 1 else 2))
                    if i == 0:
                        if app=="bmd":
                            # Uji ukuran angka besar tanpa mengubah data fixture maupun database.
                            value=page.locator("#angka .aset-kartu b").first
                            lama=value.text_content()
                            value.evaluate("e=>e.textContent='Rp 987.654.321'")
                            check(label+" nominal aset")
                            screenshot(app,"nominal-aset",width,scale)
                            value.evaluate("(e,t)=>e.textContent=t",lama)
                        screenshot(app, "ringkasan", width, scale)
                    else:
                        screenshot(app, f"menu-{i+1:02d}", width, scale)
                    if app == "humas" and b.inner_text().strip() == "Berita" and preview:
                        page.locator(".pn-entri").first.wait_for()
                        assert page.locator(".pn-entri").count() == 3
                        assert page.locator(".pn-entri").first.evaluate("e=>e.getBoundingClientRect().height") < (120 if width == 1366 and scale == 1 else 210)
                        screenshot(app, "daftar-berita", width, scale)
                    if app == "humas" and page.get_by_text("Tambah", exact=True).count():
                        page.get_by_text("Tambah", exact=True).first.click()
                        expect(page.locator(".pn-tambah-entri")).to_be_hidden()
                        if b.inner_text().strip() == "Berita":
                            if preview:
                                assert page.locator(".pn-isi form").evaluate("e=>!!(e.compareDocumentPosition(document.querySelector('.pn-entri'))&4)")
                                assert page.locator(".pn-isi form").evaluate("e=>getComputedStyle(e).gridTemplateColumns.split(' ').length") == (1 if width == 390 else 2)
                            screenshot(app, "form-berita", width, scale)
                        page.locator(".pn-isi form label").first.evaluate(
                            "e=>e.prepend('Keterangan panjang '.repeat(16))"
                        )
                        check(label + " formulir")
                        page.locator("form.pn-form-compact").get_by_role("button",name="Batal",exact=True).click()
                        expect(page.locator(".pn-tambah-entri")).to_be_visible()
                    assert page.locator(".pn-isi").inner_text().strip(), label
                print(width, scale, app, len(seen), style(".pn-atas")[0], flush=True)
                assert len(seen) == menu.count() and seen, seen
                # Latih komponen yang baru muncul saat ada data tanpa mutasi API.
                page.evaluate("""()=>{
                  const box=document.createElement('article')
                  box.id='uji-komponen'
                  box.innerHTML='<button class="a">Simpan</button><button class="k">Batal</button><button class="btn-hapus">Hapus</button><label>Nama <input></label><label><input type="checkbox"> Aktif</label>'
                  box.innerHTML+='<div id="uji-peran"><button class="btn kecil" data-aksi="utama">Uji</button><button class="a" data-aksi="sekunder">Uji</button><button class="k" data-aksi="utama">Uji</button><button class="btn-hapus" data-aksi="pendukung">Uji</button><button class="a" data-aksi="hapus">Uji</button></div>'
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
                assert_actions(app + " peran eksplisit", "rgb(22, 78, 99)", "#uji-peran button")
                sizes = page.locator("#uji-peran button").evaluate_all("""es=>es.map(e=>{
                    const s=getComputedStyle(e);return [s.height,s.fontSize,s.borderRadius,s.padding]
                })""")
                assert all(x == sizes[0] for x in sizes), (app, sizes)
                assert sizes[0][:3] == ["44px", "14px", "16px"], (app, sizes)
                assert style("#uji-komponen input")[0] == "44px", style("#uji-komponen input")
                assert page.locator("#uji-komponen tbody td").first.evaluate("e=>getComputedStyle(e).paddingBlockStart") == "6px"
                assert page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--ui-section-gap').trim()") == "16px"
                page.locator("#uji-komponen .pn-page-nav button").last.click()
                assert page.locator("#uji-komponen tbody tr:visible").count() == 2, "paginasi"
                check(app + " aksi")
                page.locator("#uji-komponen").evaluate("e=>e.remove()")
                if app == "surat":
                    assert "undefined" not in page.locator("#pratinjau-nomor-surat").text_content()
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
            if f.name not in ("maintenance.html", "survei.html"):
                expect(page.locator("[data-footer-ekosistem]")).to_have_count(1)
                expect(page.locator("[data-footer-kredit]")).to_have_text("Dirancang dan dikembangkan oleh Ari Sandi")
                assert page.locator("[data-footer-tahun]").text_content() == page.evaluate("() => `© ${window.SDN05Footer.tahunWIB()} SDN 05 Tekarang`")
            expect(page.locator("main details,main summary")).to_have_count(0)
            if f.parent.name=="layanan":
                expect(page.locator(".lp-service-card")).not_to_have_count(0)
                toggle=page.locator(".lp-service-card").first.get_by_role("button")
                toggle.click()
                expect(toggle).to_have_attribute("aria-expanded","true")
                expect(page.locator(".lp-service-detail").first).to_be_visible()
                toggle.click()
                expect(page.locator(".lp-service-detail").first).to_be_hidden()
                screenshot("layanan","publik",width,scale)
            if f.parent.name=="web" and f.name not in ("maintenance.html","survei.html","belutmetik.html"):
                screenshot("portal",f.stem,width,scale)
            if app in ("btu.html", "btk.html", "btkp.html", "cek.html", "pengaduan.html", "lacak.html", "survei.html"):
                page.mouse.move(0, 0)
                assert_actions(app, "rgb(185, 28, 28)", "button[data-aksi]:visible")
            if app == "index.html":
                expected = "#164e63" if f.parent.name == "layanan" else "#b91c1c"
                assert (
                    page.evaluate(
                        "getComputedStyle(document.documentElement).getPropertyValue('--warna-utama').trim()"
                    )
                    == expected
                )
        for name in ("btu.html","btk.html","btkp.html","pengaduan.html","lacak.html"):
            page.goto("https://layanan.test/"+name)
            check("layanan resmi "+name)
            expect(page.locator("[data-footer-ekosistem]")).to_have_count(1)
            screenshot("layanan","form-"+Path(name).stem,width,scale)
        print("Temuan", width, scale, errors, flush=True)
        page.close()
        browser.close()
        profile.cleanup()
assert not errors, errors
