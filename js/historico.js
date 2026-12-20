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
// "dados" = o resumo pronto; "respostas" = o que foi marcado (para editar).
function salvarNoHistorico(id, dados, respostas) {
  var lista = lerHistorico();
  var achado = lista.find(function (item) { return item.id === id; });
  if (achado) {
    achado.dados = dados;
    achado.respostas = respostas;
  } else {
    lista.unshift({ id: id, dados: dados, respostas: respostas });
  }
  gravarHistorico(lista);
}

// Apaga só um atendimento: fica com todos, menos o que tem esse id.
function apagarDoHistorico(id) {
  var lista = lerHistorico().filter(function (item) { return item.id !== id; });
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
      abrirDoHistorico(item); // está no resumo.js
    });
    var linha = document.createElement("li");
    linha.className = "historico__linha";
    linha.append(botao, botaoLixeira(item, linha));
    listaHistorico.append(linha);
  });
  telaHistorico.querySelector(".historico__vazio").hidden = lista.length > 0;
  telaHistorico.querySelector(".historico__apagar").hidden = lista.length === 0;
}

// A lixeira do lado de cada atendimento: apaga só aquele.
function botaoLixeira(item, linha) {
  var lixeira = document.createElement("button");
  lixeira.type = "button";
  lixeira.className = "historico__lixeira";
  lixeira.setAttribute("aria-label", "Apagar o atendimento de " + soData(item.dados.data) + ", " + ondeFoi(item.dados.lugar));
  lixeira.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>';
  lixeira.addEventListener("click", function () {
    if (!confirm("Apagar este atendimento?")) return;
    apagarDoHistorico(item.id);
    linha.classList.add("historico__linha--saindo"); // o CSS faz a linha sumir
    setTimeout(montarHistorico, 300); // depois da animação, monta a lista de novo
  });
  return lixeira;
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
