const CACHE_NAME = "new-life-90-v21";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./assets/paper-desayuno.jpg",
  "./assets/paper-comida.jpg",
  "./assets/paper-cena.jpg",
  "./assets/paper-cafe.jpg",
  "./assets/paper-gym.jpg",
  "./assets/paper-salud.jpg",
  "./assets/paper-huevos.jpg",
  "./assets/paper-hotcakes.jpg",
  "./assets/paper-molletes.jpg",
  "./assets/paper-tacos.jpg",
  "./assets/paper-picadillo.jpg",
  "./assets/paper-caldo.jpg",
  "./assets/paper-atun.jpg",
  "./assets/paper-matcha.jpg"
];

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS).catch(() => {}))
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const isNav = event.request.mode === "navigate" || (event.request.headers.get("accept") || "").includes("text/html");
  if (isNav) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then(c => c || caches.match("./index.html")))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then(cached => {
      const networked = fetch(event.request)
        .then(response => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networked;
    })
  );
});
