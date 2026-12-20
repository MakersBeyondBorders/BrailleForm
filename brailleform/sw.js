const CACHE = "brailleform-200rc2",
  assets = [
    "NOTICES.txt",
    "./",
    "index.html",
    "offline.html",
    "logo.svg",
    "192.png",
    "512.png",
    "style.css",
    "app.js",
    "louis.js",
    "tables.js",
    "app.webmanifest",
  ];
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(assets))
      .then(() => self.skipWaiting()),
  );
self.onactivate = (e) => e.waitUntil(self.clients.claim());
self.onfetch = (e) => {
  if (
    e.request.method === "GET" &&
    e.request.url.startsWith(self.registration.scope)
  )
    e.respondWith(
      caches
        .open(CACHE)
        .then((c) => c.match(e.request, { ignoreSearch: true }))
        .then((v) => v || fetch(e.request)),
    );
};
