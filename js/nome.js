// O nome que a pessoa conta para a Annie aparece no Início ("Boa tarde, Maria!").
// Ele NÃO fica guardado: cada pessoa que entra encontra o campo em branco.

var campoNome = document.querySelector("#campo-nome");
var nomeAgora = ""; // o nome só desta visita

// Apaga o nome que versões antigas do app guardavam no aparelho.
try {
  localStorage.removeItem("souin-nome");
} catch (erro) {
  // navegador que não deixa usar o localStorage: não tinha nada guardado
}

// "Bom dia", "Boa tarde" ou "Boa noite", pela hora do aparelho.
function saudacaoDaHora() {
  var hora = new Date().getHours();
  if (hora >= 5 && hora < 12) return "Bom dia";
  if (hora >= 12 && hora < 18) return "Boa tarde";
  return "Boa noite";
}

function mostrarNome() {
  var primeiro = nomeAgora.split(" ")[0]; // "Maria da Silva" -> "Maria"
  var saudacao = document.querySelector(".inicio__saudacao");
  var titulo = document.querySelector("#titulo-inicio");
  if (primeiro) {
    saudacao.textContent = saudacaoDaHora() + ",";
    titulo.textContent = primeiro + "!";
  } else {
    saudacao.textContent = saudacaoDaHora() + "!";
    titulo.textContent = "Que bom te ver.";
  }
}

// Quando a pessoa toca em "→", usa o nome (o resumo.js muda a tela).
document.querySelector(".nome__campo").addEventListener("submit", function () {
  nomeAgora = campoNome.value.trim();
  mostrarNome();
});

// Sempre em branco ao entrar, mesmo voltando pelo botão "voltar" do navegador.
function limparNome() {
  campoNome.value = "";
  nomeAgora = "";
  mostrarNome();
}
window.addEventListener("pageshow", function (evento) {
  if (evento.persisted) limparNome(); // persisted = voltou pelo "voltar"
});
limparNome();
