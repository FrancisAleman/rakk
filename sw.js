/* Rakk service worker: makes the app open and run with no connection.
   Bump VERSION whenever any file in SHELL changes so phones pick up the update,
   and bump RAKK_BUILD in index.html to match (Settings shows that number). */
const VERSION = "rakk-v17";
const SHELL_CACHE = VERSION + "-shell";
const IMG_CACHE = "rakk-photos";
const SHELL = [
  "./",
  "index.html",
  "fx.css",
  "fx.js",
  "manifest.webmanifest",
  "data/exercises.json",
  "data/foods.json",
  "vendor/zxing/reader.js",
  "vendor/zxing/zxing_reader.wasm",
  "fonts/fonts.css",
  "fonts/BarlowCondensed-500.woff2",
  "fonts/BarlowCondensed-600.woff2",
  "fonts/BarlowCondensed-700.woff2",
  "fonts/IBMPlexMono-400.woff2",
  "fonts/IBMPlexMono-500.woff2",
  "fonts/IBMPlexMono-600.woff2",
  "fonts/IBMPlexSans.woff2",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png"
];
const PHOTO_HOST = "raw.githubusercontent.com";

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL_CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.endsWith("-shell") && k !== SHELL_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Pages: try the network briefly so updates arrive, fall back to the cached copy
   so a gym with no signal still opens the app instantly. */
async function page(req) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const res = await Promise.race([
      /* no-cache: always ask GitHub whether the page changed, so an update
         shows up on the next open instead of up to 10 minutes later */
      fetch(req.url, { cache: "no-cache", credentials: "same-origin" }),
      new Promise((_, rej) => setTimeout(() => rej(new Error("slow")), 4000))
    ]);
    if (res.ok) cache.put("index.html", res.clone());
    return res;
  } catch (err) {
    return (await cache.match("index.html")) || (await cache.match("./")) || Response.error();
  }
}

/* Everything else we serve: cache first, refresh in the background. */
async function asset(req) {
  const cache = await caches.open(SHELL_CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  const net = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
  return hit || (await net) || Response.error();
}

/* Exercise photos: keep each one after its first view. */
async function photo(req) {
  const cache = await caches.open(IMG_CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === "opaque") cache.put(req, res.clone());
  return res;
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    e.respondWith(req.mode === "navigate" ? page(req) : asset(req));
  } else if (url.hostname === PHOTO_HOST && url.pathname.includes("/free-exercise-db/")) {
    e.respondWith(photo(req));
  }
  /* anything else (cloud sync, YouTube links) goes straight to the network */
});

/* Background rest alert sent by the Supabase sender when a rest ends. */
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) {}
  e.waitUntil(self.registration.showNotification(d.title || "Rest complete", {
    body: d.body || "Back to it.", tag: "rest-timer", renotify: true, icon: "icons/icon-192.png"
  }));
});

/* Tapping the "Rest complete" notification brings the app back. */
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) if ("focus" in c) return c.focus();
    return self.clients.openWindow("./");
  }));
});
