// Instalar o Souin: liga o ajudante (sw.js) e cuida do botão da página.

// 1. O ajudante só funciona em site de verdade (não com o arquivo aberto do computador).
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").catch(function () {
    // sem o ajudante, o app funciona igual, só não abre sem internet
  });
}

// 2. O botão "Instalar o Souin" (só existe na página de apresentação).
var botaoInstalar = document.querySelector(".instalar");
var passosInstalar = document.querySelector(".instalar-passos");
var convite = null; // o convite do navegador para instalar, quando ele vem

if (botaoInstalar) {
  var jaInstalado = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  botaoInstalar.hidden = Boolean(jaInstalado);

  // o navegador avisa que dá para instalar com um toque: guarda o convite
  window.addEventListener("beforeinstallprompt", function (evento) {
    evento.preventDefault();
    convite = evento;
  });

  botaoInstalar.addEventListener("click", function () {
    if (convite) {
      convite.prompt(); // abre a janelinha do navegador
      convite = null; // cada convite só vale uma vez
      passosInstalar.hidden = true;
    } else {
      mostrarPassos();
    }
  });

  window.addEventListener("appinstalled", function () {
    botaoInstalar.hidden = true;
    passosInstalar.hidden = false;
    passosInstalar.textContent = "Pronto! O Souin já está no seu aparelho. Procure o ícone verde.";
  });
}

// Sem convite (iPhone e alguns navegadores): ensina o caminho de cada aparelho.
function mostrarPassos() {
  passosInstalar.hidden = false;
  passosInstalar.querySelectorAll("[data-aparelho]").forEach(function (lista) {
    lista.hidden = lista.dataset.aparelho !== qualAparelho();
  });
}

function qualAparelho() {
  var nome = navigator.userAgent;
  // o iPad diz que é um Mac, mas Mac não tem tela de toque
  var iPad = /Macintosh/.test(nome) && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(nome) || iPad) return "iphone";
  if (/Android/.test(nome)) return "android";
  return "computador";
}
