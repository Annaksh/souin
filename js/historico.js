// Histórico de atendimentos: cada resumo fica guardado só neste celular.
// A lista mostra a data e a unidade; tocar num item reabre o resumo completo.

var CHAVE_HISTORICO = "souin-historico";

// Lê a lista guardada (o mais novo primeiro). Se não der, devolve lista vazia.
function lerHistorico() {
  try {
    var lista = JSON.parse(localStorage.getItem(CHAVE_HISTORICO) || "[]");
    return Array.isArray(lista) ? lista : [];
  } catch (erro) {
    return []; // dado estragado ou navegador que não deixa guardar
  }
}

function gravarHistorico(lista) {
  try {
    localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(lista));
  } catch (erro) {
    // navegador que não deixa guardar: o resumo funciona do mesmo jeito
  }
}

// Mesmo atendimento (mesmo id): atualiza. Atendimento novo: entra no começo.
function salvarNoHistorico(id, dados) {
  var lista = lerHistorico();
  var achado = lista.find(function (item) { return item.id === id; });
  if (achado) {
    achado.dados = dados;
  } else {
    lista.unshift({ id: id, dados: dados });
  }
  gravarHistorico(lista);
}

function apagarHistorico() {
  try {
    localStorage.removeItem(CHAVE_HISTORICO);
  } catch (erro) {
    // não tinha como guardar, então não há o que apagar
  }
}

// Um "número de etiqueta" diferente para cada atendimento.
function novoIdAtendimento() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ---------- tela ----------

var telaHistorico = document.querySelector("#historico");
var listaHistorico = telaHistorico.querySelector(".historico__lista");

// "16/12/2026, 21:15" vira "16/12/2026"
function soData(data) {
  return String(data || "").split(",")[0];
}

// A unidade vem como "UBS Vila Nova · 1,6 km · ...": fica só o nome.
// Sem unidade (cuidar em casa), mostra o lugar indicado.
function ondeFoi(lugar) {
  return lugar.unidade ? lugar.unidade.split(" · ")[0] : lugar.titulo;
}

function montarHistorico() {
  // só os itens inteiros (um item estragado não pode quebrar a tela)
  var lista = lerHistorico().filter(function (item) {
    return item && item.dados && item.dados.lugar;
  });
  listaHistorico.replaceChildren(); // limpa a lista antes de montar de novo
  lista.forEach(function (item) {
    var botao = document.createElement("button");
    botao.type = "button";
    botao.className = "cartao historico__item";
    botao.style.setProperty("--cor", "var(--" + item.dados.lugar.nivel + ")");
    var data = document.createElement("b");
    data.textContent = soData(item.dados.data);
    var lugar = document.createElement("span");
    lugar.textContent = ondeFoi(item.dados.lugar); // textContent: seguro
    botao.append(data, lugar);
    botao.addEventListener("click", function () {
      abrirDoHistorico(item.dados); // está no resumo.js
    });
    var linha = document.createElement("li");
    linha.append(botao);
    listaHistorico.append(linha);
  });
  telaHistorico.querySelector(".historico__vazio").hidden = lista.length > 0;
  telaHistorico.querySelector(".historico__apagar").hidden = lista.length === 0;
}

telaHistorico.querySelector(".historico__apagar").addEventListener("click", function () {
  if (!confirm("Apagar todos os atendimentos guardados neste celular?")) return;
  apagarHistorico();
  montarHistorico();
});

// Monta a lista toda vez que a tela abre.
function aoAbrirHistorico() {
  if (location.hash === "#historico") montarHistorico();
}
window.addEventListener("hashchange", aoAbrirHistorico);
aoAbrirHistorico();
