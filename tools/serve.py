"""Tiny static server that behaves like GitHub Pages for a project site.

python serve.py SITE_DIR [PORT] [PREFIX]      (PORT 0 = pick a free one; PREFIX default /chess-variants/)
The site is served under PREFIX only, like https://<owner>.github.io/<repo>/, with no rewrites:
a folder serves its index.html, anything else that is not a file is a 404. Paths that start with "/"
(outside PREFIX) therefore fail here exactly as they would on GitHub Pages.
"""
import functools
import http.server
import os
import socketserver
import sys
import threading
import urllib.parse

DEFAULT_PREFIX = "/chess-variants/"


class PagesHandler(http.server.SimpleHTTPRequestHandler):
    prefix = DEFAULT_PREFIX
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
        if path == self.prefix.rstrip("/"):
            self.send_response(301)
            self.send_header("Location", self.prefix)
            self.end_headers()
            return None
        if not path.startswith(self.prefix):
            self.send_error(404, "Outside the site (GitHub Pages serves this repo under %s)" % self.prefix)
            return None
        rest = path[len(self.prefix) - 1:]
        query = urllib.parse.urlsplit(self.path).query
        self.path = rest + ("?" + query if query else "")
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def start(site_dir, port=0, host="127.0.0.1", prefix=DEFAULT_PREFIX):
    prefix = "/" + prefix.strip("/") + "/"
    handler_cls = type("H", (PagesHandler,), {"prefix": prefix})
    handler = functools.partial(handler_cls, directory=os.path.abspath(site_dir))
    srv = Server((host, port), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


if __name__ == "__main__":
    site = sys.argv[1] if len(sys.argv) > 1 else "site"
    port = int(sys.argv[2]) if len(sys.argv) > 2 else 8787
    prefix = sys.argv[3] if len(sys.argv) > 3 else DEFAULT_PREFIX
    srv, port = start(site, port, prefix=prefix)
    print(f"Serving {os.path.abspath(site)} at http://127.0.0.1:{port}/{prefix.strip('/')}/  (Ctrl+C to stop)")
    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        srv.shutdown()
