// O nome que a pessoa conta para a Annie: fica salvo no aparelho
// e aparece no Início ("Boa tarde, Maria!").

var CHAVE_NOME = "souin-nome";
var campoNome = document.querySelector("#campo-nome");

function lerNome() {
  try {
    return localStorage.getItem(CHAVE_NOME) || "";
  } catch (erro) {
    return ""; // navegador que não deixa guardar
  }
}

// "Bom dia", "Boa tarde" ou "Boa noite", pela hora do aparelho.
function saudacaoDaHora() {
  var hora = new Date().getHours();
  if (hora >= 5 && hora < 12) return "Bom dia";
  if (hora >= 12 && hora < 18) return "Boa tarde";
  return "Boa noite";
}

function mostrarNome() {
  var nome = lerNome();
  var primeiro = nome.split(" ")[0]; // "Maria da Silva" -> "Maria"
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

// Quando a pessoa toca em "→", guarda o nome (o resumo.js muda a tela).
document.querySelector(".nome__campo").addEventListener("submit", function () {
  var nome = campoNome.value.trim();
  try {
    if (nome) localStorage.setItem(CHAVE_NOME, nome);
  } catch (erro) {
    // sem lugar para guardar: o nome só não fica para a próxima vez
  }
  mostrarNome();
});

campoNome.value = lerNome(); // quem já contou o nome não precisa digitar de novo
mostrarNome();
