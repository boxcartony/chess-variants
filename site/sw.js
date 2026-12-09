/* Relative-path offline + cross-origin isolation service worker (COOP + COEP credentialless) */
const CACHE_NAME = "cv-2026-12-09-quiz-pieces2d-play2d";
const ASSETS = [
  "./",
  "index.html",
  "manifest.json",
  "css/site.css",
  "js/decider.js",
  "js/board.js",
  "js/swipe.js",
  "js/app.js",
  "js/match.js",
  "data/index.json"
];

function withIsolationHeaders(resp) {
  if (!resp || resp.type === "opaque" || resp.status === 0) return resp;
  const headers = new Headers(resp.headers);
  headers.set("Cross-Origin-Opener-Policy", "same-origin");
  headers.set("Cross-Origin-Embedder-Policy", "credentialless");
  return new Response(resp.body, {
    status: resp.status,
    statusText: resp.statusText,
    headers
  });
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const isNav = event.request.mode === "navigate" || event.request.destination === "document";
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((resp) => {
          if (resp && resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return isNav ? withIsolationHeaders(resp) : resp;
        })
        .catch(() => (cached ? (isNav ? withIsolationHeaders(cached) : cached) : undefined));
      if (cached) return isNav ? withIsolationHeaders(cached) : cached;
      return network;
    })
  );
});
