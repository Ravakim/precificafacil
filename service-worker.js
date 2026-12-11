const CACHE_NAME = "precifica-facil-v1";
const ARQUIVOS_ESSENCIAIS = [
  "/precificafacil/",
  "/precificafacil/index.html",
  "/precificafacil/manifest.json",
  "/precificafacil/icons/icon-192.png",
  "/precificafacil/icons/icon-512.png",
  "/precificafacil/icons/icon-512-maskable.png"
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ARQUIVOS_ESSENCIAIS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(
        nomes.filter((nome) => nome !== CACHE_NAME).map((nome) => caches.delete(nome))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (evento) => {
  const requisicao = evento.request;
  const url = new URL(requisicao.url);

  if (requisicao.method !== "GET" || url.origin !== self.location.origin) return;

  if (requisicao.mode === "navigate") {
    evento.respondWith(
      fetch(requisicao)
        .then((resposta) => {
          const copia = resposta.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("/precificafacil/", copia));
          return resposta;
        })
        .catch(async () => (await caches.match("/precificafacil/")) || Response.error())
    );
    return;
  }

  evento.respondWith(
    caches.match(requisicao).then((armazenado) => armazenado || fetch(requisicao))
  );
});
