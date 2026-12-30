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

/* Logolar: eksikler arka planda indirilir; yeni sürümde eldekiler de tazelenir (inmeyenin eskisi kalır) */
async function syncLogos(list) {
  const c = await caches.open(LOGO_CACHE), MARK = "./logos/__surum";
  const m = await c.match(MARK), stale = !m || (await m.text()) !== VER;
  const urls = list.filter(u => typeof u === "string" && u.startsWith("logos/") && !u.includes(".."));
  let all = true;
  for (let i = 0; i < urls.length; i += 6) {
    await Promise.all(urls.slice(i, i + 6).map(async u => {
      if (!stale && (await c.match("./" + u, { ignoreSearch: true }))) return;
      try {
        const r = await fetch("./" + u, { cache: "no-cache" });
        if (r && r.ok) await c.put("./" + u, r); else all = false;
      } catch (err) { all = false; }
    }));
  }
  if (all) await c.put(MARK, new Response(VER));
}
self.addEventListener("message", e => {
  const d = e.data;
  if (d && d.type === "LOGOS" && Array.isArray(d.list)) e.waitUntil(syncLogos(d.list));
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

  // HTML / Navigasyon: kurulu sürümün sayfası önbellekten açılır. Ağdan gelen sayfa önbelleğe YAZILMAZ:
  // yeni index.html eski betiklerin yanına düşerse, yeni kurulum yarıda kaldığında uygulama çevrimdışı açılmaz.
  // Yeni sürüm yalnız servis çalışanı kurulumuyla (version.js değişince) gelir.
  const isNav = req.mode === "navigate" || /\.html$/i.test(url.pathname) || url.pathname.endsWith("/");
  if (isNav) {
    e.respondWith(
      caches.open(CACHE).then(c =>
        c.match(req, { ignoreSearch: true }).then(cached =>
          cached || fetch(req.url, { cache: "no-cache" }).catch(err => {
            if (req.mode !== "navigate") throw err;
            return c.match("./index.html").then(m => m || Response.error());
          })
        )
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
