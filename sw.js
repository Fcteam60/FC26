const CACHE = "fc27-lig-v30-50";
const LOGO_CACHE = "fc27-logos-v1";
const OPT_ASSETS = [
  "./cups/ucl.png?v=30.49",
  "./cups/uel.png?v=30.49",
  "./cups/uecl.png?v=30.49",
  "./bg-ucl.jpg?v=30.49",
  "./bg-uel.jpg?v=30.49",
  "./bg-uecl.jpg?v=30.49",
  "./icon-192.png?v=30.49",
  "./icon-512.png?v=30.49",
  "./icon-maskable-512.png?v=30.49",
  "./apple-touch-icon.png?v=30.49"
];
const FILES = [
  "./",
  "./index.html",
  "./style.css?v=30.49",
  "./data.js?v=30.49",
  "./storage.js?v=30.49",
  "./sim.js?v=30.49",
  "./analytics.js?v=30.49",
  "./duel.js?v=30.49",
  "./posters.js?v=30.49",
  "./coop.js?v=30.49",
  "./core.js?v=30.49",
  "./draw.js?v=30.49",
  "./store.js?v=30.49",
  "./backup.js?v=30.49",
  "./ui-setup.js?v=30.49",
  "./ui-home.js?v=30.49",
  "./ui-squad.js?v=30.49",
  "./ui-fx.js?v=30.49",
  "./ui-records.js?v=30.49",
  "./ui-heat.js?v=30.49",
  "./ui-story.js?v=30.49",
  "./ui-viz.js?v=30.49",
  "./main.js?v=30.49",
  "./manifest.webmanifest"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(c =>
      Promise.all(
        FILES.map(u =>
          fetch(u, { cache: "no-cache" }).then(r => {
            if (!r || !r.ok) throw new Error("Cache fetch failed: " + u);
            return c.put(u, r);
          })
        )
      )
    ).then(() => caches.open(CACHE).then(c => Promise.all(
      OPT_ASSETS.map(u => fetch(u, { cache: "no-cache" }).then(r => (r && r.ok ? c.put(u, r) : null)).catch(() => null))
    ))).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== LOGO_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: "window" }))
      .then(cs => cs.forEach(cl => cl.postMessage({ type: "SW_UPDATED", cache: CACHE })))
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Sürüm etiketli JS ve CSS (?v=...): Cache-First (anında açılış, yeni sürümde URL değişir)
  const isVersionedAsset = /\.(js|css)$/i.test(url.pathname) && /[?&]v=/.test(url.search);
  if (isVersionedAsset) {
    e.respondWith(
      caches.open(CACHE).then(c =>
        c.match(req).then(cached => {
          if (cached) return cached;
          return fetch(req.url, { cache: "no-cache" }).then(r => {
            if (r && r.ok) {
              const cl = r.clone();
              e.waitUntil(c.put(req, cl).catch(() => null));
            }
            return r;
          });
        })
      )
    );
    return;
  }

  // HTML / Navigasyon: Stale-While-Revalidate (önbellekten anında aç, arka planda güncelle)
  const isNav = req.mode === "navigate" || /\.html$/i.test(url.pathname) || url.pathname.endsWith("/");
  if (isNav) {
    e.respondWith(
      caches.open(CACHE).then(c =>
        c.match(req, { ignoreSearch: true })
          .then(m => m || (req.mode === "navigate" ? c.match("./index.html", { ignoreSearch: true }) : null))
          .then(cached => {
            const net = fetch(req.url, { cache: "no-cache" })
              .then(r => {
                if (r && r.ok) {
                  const cl1 = r.clone();
                  const cl2 = req.mode === "navigate" ? r.clone() : null;
                  e.waitUntil(
                    Promise.all([
                      c.put(req, cl1),
                      cl2 ? c.put("./index.html", cl2) : Promise.resolve()
                    ]).catch(() => null)
                  );
                }
                return r;
              })
              .catch(() => cached);
            if (cached) {
              e.waitUntil(net);
              return cached;
            }
            return net;
          })
      )
    );
    return;
  }

  // Logolar kalıcı LOGO_CACHE'te saf Cache-First (36'lı tabloda paralel ağ tıkanmasını önler)
  const isLogo = /\/logos\//i.test(url.pathname);
  const targetCache = isLogo ? LOGO_CACHE : CACHE;
  e.respondWith(
    caches.open(targetCache).then(c =>
      c.match(req, { ignoreSearch: true }).then(cached => {
        if (cached && isLogo) return cached;
        const net = fetch(req)
          .then(r => {
            if (r && r.ok) {
              const cl = r.clone();
              c.put(req, cl).catch(() => null);
            }
            return r;
          })
          .catch(() => cached || Response.error());
        if (cached) {
          e.waitUntil(net);
          return cached;
        }
        return net;
      })
    )
  );
});
