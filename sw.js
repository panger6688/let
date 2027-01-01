// Let's do it - Offline & Instant-Load Service Worker (v3.8.40)
const CACHE_NAME = "ld-static-v3840";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

function isStaticAsset(url) {
  const p = url.pathname.toLowerCase();
  if (p.includes("/api/")) return false;
  return (
    p.endsWith(".js") ||
    p.endsWith(".json") ||
    p.endsWith(".css") ||
    p.endsWith(".svg") ||
    p.endsWith(".png") ||
    p.endsWith(".jpg") ||
    p.endsWith(".webp") ||
    p.endsWith(".woff2") ||
    p.includes("/vocab_data/") ||
    p.includes("/dict_data/") ||
    p.includes("/roots_data/") ||
    p.includes("/data/") ||
    p.includes("/images/")
  );
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/sw.js")) return;

  // Navigation (HTML): network-first with 3.5s timeout fallback to cache
  if (req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/")) {
    event.respondWith(
      new Promise((resolve) => {
        let settled = false;
        const timer = setTimeout(() => {
          caches.match(req).then((cached) => {
            if (!settled && cached) {
              settled = true;
              resolve(cached);
            }
          });
        }, 3500);
        fetch(req)
          .then((res) => {
            clearTimeout(timer);
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
            }
            if (!settled) {
              settled = true;
              resolve(res);
            }
          })
          .catch(() => {
            clearTimeout(timer);
            caches.match(req).then((cached) => {
              if (!settled) {
                settled = true;
                resolve(cached || new Response("Offline", { status: 503 }));
              }
            });
          });
      })
    );
    return;
  }

  // Static data packs & scripts: cache-first + silent background revalidate
  if (isStaticAsset(url)) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(req).then((cached) => {
          const networkFetch = fetch(req)
            .then((res) => {
              if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
              return res;
            })
            .catch(() => cached);
          return cached || networkFetch;
        })
      )
    );
  }
});
