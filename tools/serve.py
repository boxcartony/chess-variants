"""Tiny static server with the same single-page fallback as netlify.toml.

python serve.py SITE_DIR [PORT]      (PORT 0 = pick a free one)
Real files are served as they are; any path without a file extension that is
not a file gets /index.html, like Netlify's  /*  /index.html  200  rule.
"""
import functools
import http.server
import os
import socketserver
import sys
import threading
import urllib.parse


class SPAHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".json": "application/json",
        ".svg": "image/svg+xml",
        ".webmanifest": "application/manifest+json",
        ".woff2": "font/woff2",
    }

    def send_head(self):
        path = urllib.parse.urlsplit(self.path).path
        local = self.translate_path(path)
        if not os.path.exists(local) or (os.path.isdir(local) and not os.path.exists(os.path.join(local, "index.html"))):
            if "." not in os.path.basename(path.rstrip("/")):
                self.path = "/index.html"
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def start(site_dir, port=0, host="127.0.0.1"):
    handler = functools.partial(SPAHandler, directory=os.path.abspath(site_dir))
    srv = Server((host, port), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


if __name__ == "__main__":
    site = sys.argv[1] if len(sys.argv) > 1 else "site"
    port = int(sys.argv[2]) if len(sys.argv) > 2 else 8787
    srv, port = start(site, port)
    print(f"Serving {os.path.abspath(site)} at http://127.0.0.1:{port}/  (Ctrl+C to stop)")
    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        srv.shutdown()
