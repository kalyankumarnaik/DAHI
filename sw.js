const CACHE_NAME = "kumbha-dahi-shell-v1";
const APP_SHELL = [
  "./index.html",
  "./styles.css",
  "./dashboards.css",
  "./extras.css",
  "./print.css",
  "./env.config.js",
  "./app.js",
  "./reviews.js",
  "./recipes.html",
  "./recipes.js",
  "./quality.html",
  "./quality.js",
  "./gifting.html",
  "./gifting.js",
  "./customer-login.html",
  "./admin-login.html",
  "./auth.js",
  "./offline.html"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(APP_SHELL);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) {
            return k !== CACHE_NAME;
          })
          .map(function (k) {
            return caches.delete(k);
          })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  if (event.request.url.indexOf("/api/") !== -1) return;

  event.respondWith(
    fetch(event.request)
      .then(function (networkResponse) {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === "basic") {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(event.request, copy);
          });
        }
        return networkResponse;
      })
      .catch(function () {
        return caches.match(event.request).then(function (cached) {
          if (cached) return cached;
          if (event.request.mode === "navigate") {
            return caches.match("./offline.html");
          }
          return undefined;
        });
      })
  );
});
