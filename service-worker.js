const CACHE_NAME = "meufin-cache-v1";
const ASSETS = [
  "./",
  "index.html",
  "entradas.html",
  "relatorio.html",
  "config.html",
  "manifest.webmanifest",
  "assets/css/style.css",
  "assets/js/app.js",
  "assets/vendor/jspdf/jspdf.umd.min.js",
  "assets/vendor/jspdf/jspdf.plugin.autotable.min.js",
  "assets/js/logger.js",
  "assets/js/db.js",
  "assets/js/charts.js",
  "assets/js/report.js",
  "assets/js/email.js",
  "assets/js/whatsapp.js",
  "assets/img/icon-192.png",
  "assets/img/icon-512.png",
  "assets/vendor/jspdf/",
  "log.html",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  // Só lidamos com GETs
  if (event.request.method !== "GET") return;

  const requestUrl = new URL(event.request.url);

  // Não interceptar requisições cross-origin (CDNs ou outros hosts) — deixe a rede tratá-las.
  if (requestUrl.origin !== self.location.origin) {
    return; // permite que o navegador processe normalmente
  }

  // Para navegação (pages), tentar a rede e em caso de falha devolver o index.html (só para SPA navigation)
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() => caches.match("index.html"))
    );
    return;
  }

  // Para recursos same-origin, usar cache-first com fallback de rede
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          // persistir em cache para offline
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => {
          // se não achou no cache e a rede falhou, apenas rejeitar — evita retornar HTML para um arquivo .js
          return Promise.reject('network error');
        });
    })
  );
});
