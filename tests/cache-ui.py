"""Uji cache HTTP Chromium lintas origin. Playwright route menonaktifkan cache."""

from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright

web = Path(__file__).resolve().parents[1] / "web"
headers = (web / "_headers").read_text().splitlines()
paths = ("/tema-bersama.css", "/panel-ui.css")
policies = {p: headers[headers.index(p) + 1].strip() for p in paths}
events = []


class Local(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path in paths and self.server is portal:
            body = (web / self.path[1:]).read_bytes()
            if updated and self.path == paths[0]:
                body = body.replace(b"--panel-tinggi-kontrol: 44px", b"--panel-tinggi-kontrol: 48px")
            etag = '"baru"' if updated and self.path == paths[0] else '"awal"'
            status = 304 if self.headers.get("If-None-Match") == etag else 200
            events.append((self.path, status, self.headers.get("If-None-Match")))
            self.send_response(status)
            self.send_header("Content-Type", "text/css")
            self.send_header("ETag", etag)
            name, value = policies[self.path].split(":", 1)
            self.send_header(name, value.strip())
            if status == 304:
                body = b""
        elif self.path == "/" and self.server is panel:
            links = "".join(f'<link rel="stylesheet" href="{origin}{p}">' for p in paths)
            body = (
                f'<!doctype html><html data-tema="aplikasi">{links}'
                '<body class="pn-admin"><div class="pn-atas">'
                '<button class="pn-ikon">Menu</button></div></body></html>'
            ).encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/html")
            # Blokir juga impor tema jarak jauh dari CSS.
            self.send_header("Content-Security-Policy", f"default-src 'none'; style-src {origin}")
        else:
            return self.send_error(404)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


@contextmanager
def server():
    with ThreadingHTTPServer(("127.0.0.1", 0), Local) as http:
        thread = Thread(target=http.serve_forever, daemon=True)
        thread.start()
        try:
            yield http
        finally:
            http.shutdown()
            thread.join()


with server() as portal, server() as panel, sync_playwright() as pw:
    origin = f"http://portal.localhost:{portal.server_port}"
    browser = pw.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(service_workers="block")
    for i, height in enumerate((44, 44, 48)):
        updated = i == 2
        events.clear()
        if i:
            page.reload()
        else:
            page.goto(f"http://panel.localhost:{panel.server_port}/")
        assert page.locator(".pn-ikon").bounding_box()["height"] == height, events
        expected = [
            (p, 304 if i and not (updated and p == paths[0]) else 200, '"awal"' if i else None) for p in paths
        ]
        assert sorted(events) == sorted(expected), events
        print(height, events)
    browser.close()
