// R$ 12 Mil em 2027 — cache offline do site (GitHub Pages / tela inicial).
// Ao publicar uma versão nova da página, troque o número da versão do cache.
var CACHE = "r12mil2027-v1";
var ARQUIVOS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./assets/icon-192.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(
        ARQUIVOS.map(function (url) {
          return cache.add(url).catch(function () {});
        })
      );
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (nomes) {
      return Promise.all(
        nomes
          .filter(function (nome) { return nome !== CACHE; })
          .map(function (nome) { return caches.delete(nome); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(function (emCache) {
      var rede = fetch(event.request)
        .then(function (resposta) {
          if (resposta && resposta.ok) {
            var copia = resposta.clone();
            caches.open(CACHE).then(function (cache) {
              cache.put(event.request, copia);
            });
          }
          return resposta;
        })
        .catch(function () {
          return emCache;
        });
      // Página: tenta a rede primeiro (versão nova), cai para o cache offline.
      if (event.request.mode === "navigate") return rede;
      return emCache || rede;
    })
  );
});
