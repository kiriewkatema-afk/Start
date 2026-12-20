/* Shelfy service worker 2.0
 * — сторінка, css і js: спершу мережа (щоб оновлення приходили одразу), без зв'язку — з кешу;
 * — бібліотеки (vendor/, Firebase SDK, шрифти): з кешу, бо їхні адреси не змінюються;
 * — запити до бази Firestore і входу не кешуються (Firebase має власний офлайн-кеш). */
const VER = "shelfy-2.0";
const CORE = ["./", "index.html", "css/shelfy.css?v=2.0", "js/app.js?v=2.0", "manifest.webmanifest", "icon-192.png"];
const LIBS = ["vendor/html5-qrcode.min.js", "vendor/barcode-detector/ponyfill.js", "vendor/barcode-detector/zxing-exported.js", "vendor/zxing/zxing_reader.wasm"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VER).then(c => Promise.all([...CORE, ...LIBS].map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k != VER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const isLib = u => u.origin == location.origin ? u.pathname.includes("/vendor/") :
  (u.hostname == "www.gstatic.com" && u.pathname.startsWith("/firebasejs/")) || u.hostname == "fonts.gstatic.com" || u.hostname == "fonts.googleapis.com" ||
  u.hostname == "cdn.jsdelivr.net" || u.hostname == "cdnjs.cloudflare.com";
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method != "GET") return;
  const u = new URL(r.url);
  if (isLib(u)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
      if (res.ok || res.type == "opaque") { const cp = res.clone(); caches.open(VER).then(c => c.put(r, cp)) }
      return res
    })));
    return;
  }
  if (u.origin != location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const cp = res.clone(); caches.open(VER).then(c => c.put(r, cp)) }
    return res
  }).catch(() => caches.match(r, { ignoreSearch: r.mode == "navigate" }).then(m => m || (r.mode == "navigate" ? caches.match("index.html") : undefined)).then(m => m || Response.error())));
});
/* сповіщення про терміни: клік відкриває програму */
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => cs.length ? cs[0].focus() : self.clients.openWindow("./")));
});
