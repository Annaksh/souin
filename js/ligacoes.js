// Liga os botões que ainda não faziam nada:
// os links que abrem o mapa já filtrado e os botões de voz da conversa.

// ---------- 1. links que abrem o mapa já filtrado ----------
// Um link com data-filtro="ubs" abre o mapa e marca o filtro "UBS".

document.addEventListener("click", function (evento) {
  var link = evento.target.closest("[data-filtro]");
  if (!link) return;
  var filtro = document.getElementById("filtro-" + link.dataset.filtro);
  if (filtro) filtro.checked = true;
});

// ---------- 2. a Annie lê em voz alta (🔊) ----------

var temVoz = "speechSynthesis" in window;
var botaoLerTudo = document.querySelector(".conversa__ler");

// A Annie é menina: vozes femininas em português, da mais natural para a mais simples.
var vozesPreferidas = ["Francisca", "Thalita", "Google português do Brasil", "Luciana", "Maria"];
var vozesMasculinas = /Daniel|Ant[oô]nio|Felipe|Donato|F[aá]bio|J[uú]lio|Humberto|Nicolau|Val[eé]rio/i;
var vozDaAnnie = null;

function escolherVoz() {
  var vozes = speechSynthesis.getVoices().filter(function (voz) {
    return /^pt[-_]BR/i.test(voz.lang);
  });
  for (var i = 0; i < vozesPreferidas.length; i++) {
    var achada = vozes.find(function (voz) {
      return voz.name.indexOf(vozesPreferidas[i]) !== -1;
    });
    if (achada) return (vozDaAnnie = achada);
  }
  // nenhuma conhecida: qualquer uma em português que não seja de homem
  vozDaAnnie = vozes.find(function (voz) { return !vozesMasculinas.test(voz.name); }) || null;
}

if (temVoz) {
  escolherVoz();
  speechSynthesis.addEventListener("voiceschanged", escolherVoz); // a lista chega atrasada
}

// Põe um ponto no fim da frase, se ela ainda não termina com . ? ou !
function comPonto(frase) {
  return /[.?!]$/.test(frase) ? frase : frase + ".";
}

// O texto de um balão, sem o "🔊 Ouvir" do botão de dentro dele.
// Cada item de lista vira uma frase, para a voz fazer a pausa.
function textoDoBalao(balao) {
  var copia = balao.cloneNode(true);
  copia.querySelectorAll("button").forEach(function (botao) {
    botao.remove();
  });
  var partes = [];
  copia.querySelectorAll("p, li").forEach(function (pedaco) {
    partes.push(comPonto(pedaco.textContent.replace(/\s+/g, " ").trim()));
  });
  if (partes.length === 0) partes.push(comPonto(copia.textContent.replace(/\s+/g, " ").trim()));
  return partes.join(" ");
}

// Enquanto a voz lê, a Annie do topo "fala" (CSS: .annie-falando)
// e o balão que está sendo lido fica marcado (.balao--lendo).
var telaConversa = document.getElementById("conversa");
var vezDaFala = 0; // cada fala nova ganha um número; só a última vale

function mostrarFalando(balao) {
  telaConversa.classList.add("annie-falando");
  if (balao) balao.classList.add("balao--lendo");
}

function esconderFalando() {
  telaConversa.classList.remove("annie-falando");
  document.querySelectorAll(".balao--lendo").forEach(function (balao) {
    balao.classList.remove("balao--lendo");
  });
}

function pararDeFalar() {
  vezDaFala++; // o "terminou" da fala antiga não vale mais
  if (temVoz) speechSynthesis.cancel();
  botaoLerTudo.setAttribute("aria-pressed", "false");
  esconderFalando();
}

function falar(texto, aoTerminar, balao) {
  if (!temVoz) {
    mostrarRecado("Este navegador não lê em voz alta.");
    return;
  }
  pararDeFalar(); // para o que estava falando antes
  var minhaVez = vezDaFala;
  var fala = new SpeechSynthesisUtterance(texto);
  fala.lang = "pt-BR";
  if (vozDaAnnie) fala.voice = vozDaAnnie;
  fala.rate = 1.1; // um pouco mais rápida que o normal: soa mais viva
  fala.pitch = 1.1; // tom um pouco mais agudo, de menina
  fala.onend = fala.onerror = function () {
    if (minhaVez !== vezDaFala) return; // já começou outra fala
    esconderFalando();
    if (aoTerminar) aoTerminar();
  };
  mostrarFalando(balao);
  speechSynthesis.speak(fala);
}

// "Ler tudo": lê a conversa e as respostas. Tocando de novo, para.
botaoLerTudo.addEventListener("click", function () {
  if (botaoLerTudo.getAttribute("aria-pressed") === "true") {
    pararDeFalar();
    return;
  }
  var partes = [];
  document.querySelectorAll("#conversa .chat .balao:not(.digitando)").forEach(function (balao) {
    var quem = balao.classList.contains("balao--eu") ? "Você: " : "";
    partes.push(quem + textoDoBalao(balao)); // textoDoBalao já termina com ponto
  });
  var respostas = Array.prototype.map.call(document.querySelectorAll("#conversa .respostas button"), function (resposta) {
    return resposta.textContent.trim();
  });
  partes.push("Responda: " + respostas.join(", ou ") + ".");
  falar(partes.join(" "), pararDeFalar);
  if (temVoz) botaoLerTudo.setAttribute("aria-pressed", "true");
});

// "Ouvir": lê só o balão onde o botão está. Um "ouvinte" só, na página
// inteira, porque os balões da conversa são criados depois (conversa.js).
document.addEventListener("click", function (evento) {
  var botao = evento.target.closest(".balao__ouvir");
  if (botao) falar(textoDoBalao(botao.closest(".balao")), null, botao.closest(".balao"));
});

// Saiu da conversa: a Annie para de falar.
window.addEventListener("hashchange", function () {
  if (location.hash !== "#conversa") pararDeFalar();
});

// ---------- 3. responder falando (🎤) ----------
// Ouve "sim" ou "não" e toca na resposta certa. Só nas perguntas de sim/não
// (as que têm botões com data-resposta="sim" e "nao").

var botaoMic = document.querySelector(".falar__mic");

botaoMic.addEventListener("click", function () {
  var Reconhecer = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Reconhecer) {
    mostrarRecado("Este navegador não ouve a voz. Toque na resposta.");
    return;
  }
  var sim = document.querySelector('#conversa .respostas [data-resposta="sim"]');
  var nao = document.querySelector('#conversa .respostas [data-resposta="nao"]');
  if (!sim || !nao) {
    mostrarRecado("Nesta pergunta, toque na resposta.");
    return;
  }
  pararDeFalar(); // a Annie não pode falar enquanto escuta
  var ouvido = new Reconhecer();
  ouvido.lang = "pt-BR";
  ouvido.onstart = function () {
    botaoMic.classList.add("falar__mic--ouvindo");
    mostrarRecado("Pode falar: sim ou não");
  };
  ouvido.onend = function () {
    botaoMic.classList.remove("falar__mic--ouvindo");
  };
  ouvido.onerror = function () {
    mostrarRecado("Não consegui ouvir. Toque na resposta.");
  };
  ouvido.onresult = function (resultado) {
    var dito = resultado.results[0][0].transcript.toLowerCase();
    if (/\bsim\b/.test(dito)) {
      sim.click();
    } else if (/\bn[aã]o\b/.test(dito)) {
      nao.click();
    } else {
      mostrarRecado("Não entendi. Fale \"sim\" ou \"não\".");
    }
  };
  ouvido.start();
});
