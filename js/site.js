// Página do computador: o carrossel de telas passa sozinho
// e o topo mostra em que parte da página você está.

var carrossel = document.querySelector(".carrossel");
var opcoes = carrossel.querySelectorAll("input");
var parado = false;

// Com o mouse em cima, o carrossel espera a pessoa olhar.
carrossel.addEventListener("mouseenter", function () {
  parado = true;
});
carrossel.addEventListener("mouseleave", function () {
  parado = false;
});

// Fora da tela, o carrossel descansa: não gasta o celular à toa.
var aparecendo = true;
new IntersectionObserver(function (mudancas) {
  aparecendo = mudancas[mudancas.length - 1].isIntersecting;
}).observe(carrossel);

// No celular, as telas do carrossel ficam sem animação, para a página deslizar leve.
var noCelular = matchMedia("(max-width: 1000px), (hover: none)").matches;
function acalmarTela(janela) {
  var pagina = janela.contentDocument; // vazio quando o arquivo é aberto direto do computador
  if (pagina && pagina.body) pagina.body.classList.add("sem-animacao");
}
if (noCelular) {
  carrossel.querySelectorAll("iframe").forEach(function (janela) {
    acalmarTela(janela); // já carregou?
    janela.addEventListener("load", function () { acalmarTela(janela); });
  });
}

// Marca a próxima bolinha; o CSS traz a tela dela para a frente.
function passarTela() {
  if (parado || !aparecendo) return;
  var atual = carrossel.querySelector("input:checked");
  var posicao = Array.prototype.indexOf.call(opcoes, atual);
  var proxima = (posicao + 1) % opcoes.length;
  opcoes[proxima].checked = true;
}

// As telas do carrossel são o app de verdade, abertas com "#" no endereço.
// Ao carregar, o navegador rola a página até elas. Enquanto a pessoa
// não mexer na página, toda rolagem é desfeita: a página fica no topo.
var mexeu = false;
["wheel", "touchstart", "keydown", "mousedown"].forEach(function (evento) {
  addEventListener(evento, function () {
    mexeu = true;
  }, { passive: true });
});
addEventListener("scroll", function () {
  if (!mexeu && !location.hash && scrollY > 0) scrollTo({ top: 0, behavior: "instant" });
});

// Topo: marca o link da seção que está no meio da tela.
var links = document.querySelectorAll(".topo__links a");

var vigia = new IntersectionObserver(
  function (mudancas) {
    mudancas.forEach(function (mudanca) {
      if (!mudanca.isIntersecting) return;
      var id = mudanca.target.id;
      links.forEach(function (link) {
        var eDessa = link.getAttribute("href") === "#" + id;
        link.classList.toggle("ativo", eDessa);
        if (eDessa) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  },
  // só conta a faixa fininha no meio da tela
  { rootMargin: "-45% 0px -54% 0px" }
);

links.forEach(function (link) {
  var secao = document.querySelector(link.getAttribute("href"));
  if (secao) vigia.observe(secao);
});
// No destaque (sem link), nenhum link fica marcado.
vigia.observe(document.querySelector(".destaque"));

// Quem desliga animações no aparelho não vê o carrossel andar.
var semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
if (!semMovimento.matches) {
  setInterval(passarTela, 4000);
}

// QR Code de verdade: leva para o app neste mesmo site.
var caixaQR = document.querySelector(".qr__codigo--real");
if (caixaQR && window.qrcode) {
  var linkDoApp = new URL("app.html", location.href).href;
  var qr = qrcode(0, "M");
  qr.addData(linkDoApp);
  qr.make();
  caixaQR.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  caixaQR.dataset.link = linkDoApp;
}

// Topo em tela estreita: os três pontinhos abrem e fecham a lista de seções.
var topo = document.querySelector(".topo");
var botaoMais = document.querySelector(".topo__mais");

function abrirLista(abrir) {
  topo.classList.toggle("topo--aberto", abrir);
  botaoMais.setAttribute("aria-expanded", abrir ? "true" : "false");
}

botaoMais.addEventListener("click", function () {
  abrirLista(!topo.classList.contains("topo--aberto"));
});

// fecha ao escolher uma seção, ao tocar fora da lista ou ao apertar Esc
document.addEventListener("click", function (evento) {
  if (evento.target.closest(".topo__links a") || !evento.target.closest(".topo")) {
    abrirLista(false);
  }
});
document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape") abrirLista(false);
});
