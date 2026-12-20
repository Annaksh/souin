// Ajudante do app instalado: guarda uma cópia dos arquivos para abrir sem internet.
// Com internet, sempre vale a versão nova. A cópia só entra quando a internet falha.

var GAVETA = "souin-v1"; // nome do lugar onde as cópias ficam

var ARQUIVOS = [
  "app.html",
  "css/base.css",
  "css/app/geral.css",
  "css/app/nome.css",
  "css/app/inicio.css",
  "css/app/ficha.css",
  "css/app/conversa.css",
  "css/app/resultado.css",
  "css/app/mapa.css",
  "css/app/resumo.css",
  "css/app/menu.css",
  "css/app/historico.css",
  "css/app/toque.css",
  "js/ficha.js",
  "js/nome.js",
  "js/ligacoes.js",
  "js/vendor/qrcode.js",
  "js/vendor/jspdf.umd.min.js",
  "js/pdf-resumo.js",
  "js/historico.js",
  "js/resumo.js",
  "js/conversa.js",
  "js/instalar.js",
  "img/icone.svg"
];

// 1. Ao instalar: guarda a primeira cópia de tudo.
self.addEventListener("install", function (evento) {
  self.skipWaiting(); // não espera fechar o app para começar a valer
  evento.waitUntil(
    caches.open(GAVETA).then(function (gaveta) {
      return gaveta.addAll(ARQUIVOS);
    })
  );
});

// 2. Ao começar a valer: joga fora as gavetas de versões antigas do Souin.
self.addEventListener("activate", function (evento) {
  evento.waitUntil(
    caches.keys().then(function (nomes) {
      var velhas = nomes.filter(function (nome) {
        return nome.startsWith("souin-") && nome !== GAVETA;
      });
      return Promise.all(velhas.map(function (nome) { return caches.delete(nome); }));
    })
  );
});

// 3. A cada arquivo pedido: internet primeiro, cópia se falhar.
self.addEventListener("fetch", function (evento) {
  var pedido = evento.request;
  // só cuida dos arquivos do próprio Souin
  if (pedido.method !== "GET" || !pedido.url.startsWith(self.location.origin)) return;

  evento.respondWith(
    fetch(pedido)
      .then(function (resposta) {
        if (resposta.status === 200) {
          var copia = resposta.clone();
          evento.waitUntil(
            caches.open(GAVETA).then(function (gaveta) { return gaveta.put(pedido, copia); })
          );
        }
        return resposta;
      })
      .catch(function () {
        return caches.match(pedido).then(function (guardada) {
          return guardada || Response.error();
        });
      })
  );
});
