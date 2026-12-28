importScripts("./version.js"); // VER buradan gelir (tek sürüm kaynağı)
const CACHE = "fc27-lig-v" + VER.replace(/\./g, "-");
const V = "?v=" + VER;
const LOGO_CACHE = "fc27-logos-v1";
const OPT_ASSETS = [
  "./cups/ucl.png" + V,
  "./cups/uel.png" + V,
  "./cups/uecl.png" + V,
  "./bg-ucl.jpg" + V,
  "./bg-uel.jpg" + V,
  "./bg-uecl.jpg" + V,
  "./icon-192.png" + V,
  "./icon-512.png" + V,
  "./icon-maskable-512.png" + V,
  "./apple-touch-icon.png" + V
];
const FILES = [
  "./gol.mp3",
  "./cim.png",
  "./duduk-baslama.wav",
  "./duduk-bitis.wav",
  "./",
  "./index.html",
  "./style.css" + V,
  "./version.js" + V,
  "./data.js" + V,
  "./storage.js" + V,
  "./sim.js" + V,
  "./analytics.js" + V,
  "./duel.js" + V,
  "./posters.js" + V,
  "./coop.js" + V,
  "./core.js" + V,
  "./loop.js" + V,
  "./draw.js" + V,
  "./store.js" + V,
  "./backup.js" + V,
  "./ui-setup.js" + V,
  "./ui-home.js" + V,
  "./lineup.js" + V,
  "./ui-squad.js" + V,
  "./ui-fx.js" + V,
  "./ui-records.js" + V,
  "./ui-heat.js" + V,
  "./ui-story.js" + V,
  "./ui-viz.js" + V,
  "./ui-gazete.js" + V,
  "./fonts/pf-latin-900-normal.woff2",
  "./fonts/pf-latin-ext-900-normal.woff2",
  "./fonts/pf-latin-500-italic.woff2",
  "./fonts/pf-latin-ext-500-italic.woff2",
  "./main.js" + V,
  "./pg.js" + V,
  "./pg-kupa.png",
  "./pg-stad-l.png",
  "./pg-stad-r.png",
  "./fonts/pg-dar-700.woff",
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
