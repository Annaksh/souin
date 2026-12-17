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

// Marca a próxima bolinha; o CSS traz a tela dela para a frente.
function passarTela() {
  if (parado) return;
  var atual = carrossel.querySelector("input:checked");
  var posicao = Array.prototype.indexOf.call(opcoes, atual);
  var proxima = (posicao + 1) % opcoes.length;
  opcoes[proxima].checked = true;
}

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
