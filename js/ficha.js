// Ficha de saúde: "Não tenho" não fica marcado junto com as outras
// opções, a barra do topo mostra quantas partes já foram preenchidas,
// o botão "+ Adicionar outro remédio" cria mais uma linha
// e a ficha fica guardada no celular (localStorage).

var ficha = document.querySelector(".ficha");
var grupos = ficha.querySelectorAll(".ficha__grupo");
var progresso = ficha.querySelector(".ficha__progresso");
var textoProgresso = progresso.querySelector(".progresso__texto");
var listaRemedios = ficha.querySelector(".remedios");
var botaoMais = ficha.querySelector(".ficha__mais");

// Campos de escrever e de escolher numa lista.
var CAMPOS = "input[type=text], input[type=tel], input[type=number], select, textarea";

// Cada vez que algo muda na ficha (marcar, desmarcar, escrever ou escolher).
function aoMudar(evento) {
  var mexido = evento.target;
  var grupo = mexido.closest(".ficha__grupo");
  var nada = grupo.querySelector("[data-nada]");

  // Só os grupos que têm "Não tenho" / "Não tomo" / "Nenhuma"...
  if (nada && (mexido.checked || mexido.type !== "checkbox")) {
    if (mexido === nada) {
      // Marcou "Não tenho": desmarca as outras e limpa o que foi escrito.
      grupo.querySelectorAll("input, select").forEach(function (campo) {
        if (campo === nada) return;
        if (campo.type === "checkbox") campo.checked = false;
        else campo.value = "";
      });
    } else if (mexido.type === "checkbox" || mexido.value !== "") {
      // Marcou outra opção ou escreveu algo: desmarca "Não tenho".
      nada.checked = false;
    }
  }

  contarPartes();
  salvar(); // guarda a cada mudança: se fechar o app, nada se perde
}

// Conta as partes com alguma coisa marcada, escrita ou escolhida.
function contarPartes() {
  var feitas = 0;
  grupos.forEach(function (grupo) {
    var temMarcado = grupo.querySelector("input:checked");
    var temEscrito = Array.prototype.some.call(
      grupo.querySelectorAll(CAMPOS),
      function (campo) { return campo.value.trim() !== ""; }
    );
    if (temMarcado || temEscrito) feitas = feitas + 1;
  });

  textoProgresso.textContent = feitas + " de " + grupos.length + " partes";
  progresso.style.setProperty("--feito", (feitas / grupos.length) * 100 + "%");
}

// "+ Adicionar outro remédio": copia a primeira linha, vazia, no fim da lista.
function adicionarRemedio() {
  var nova = listaRemedios.firstElementChild.cloneNode(true);
  nova.querySelectorAll("input, select").forEach(function (campo) {
    campo.value = "";
  });
  listaRemedios.append(nova);
  return nova;
}

botaoMais.addEventListener("click", function () {
  adicionarRemedio().querySelector("input").focus();
});

ficha.addEventListener("change", aoMudar);
ficha.addEventListener("input", aoMudar);

// ---------- guardar no celular ----------

var CHAVE = "souin-ficha"; // o nome da "gaveta" no localStorage

// Guarda tudo o que está marcado ou escrito, como uma lista de [nome, valor].
function salvar() {
  var respostas = Array.from(new FormData(ficha));
  try {
    localStorage.setItem(CHAVE, JSON.stringify(respostas));
  } catch (erro) {
    // celular sem espaço ou modo anônimo: segue sem guardar
  }
}

// Ao abrir o app, coloca de volta o que estava guardado.
function carregar() {
  var respostas;
  try {
    respostas = JSON.parse(localStorage.getItem(CHAVE)) || [];
  } catch (erro) {
    respostas = [];
  }

  // primeiro cria as linhas de remédio que faltam
  var quantosRemedios = respostas.filter(function (resposta) {
    return resposta[0] === "remedio-nome";
  }).length;
  for (var i = 1; i < quantosRemedios; i++) adicionarRemedio();

  // depois preenche cada resposta no seu lugar
  var usados = {}; // quantos campos com o mesmo nome já foram preenchidos
  respostas.forEach(function (resposta) {
    var nome = resposta[0];
    var valor = resposta[1];
    var campos = ficha.querySelectorAll('[name="' + nome + '"]');
    if (campos.length === 0) return;

    if (campos[0].type === "checkbox" || campos[0].type === "radio") {
      // opções: marca a que tem o mesmo valor
      campos.forEach(function (campo) {
        if (campo.value === valor) campo.checked = true;
      });
    } else {
      // campos de escrever: o 1º valor vai no 1º campo, o 2º no 2º...
      var posicao = usados[nome] || 0;
      if (campos[posicao]) campos[posicao].value = valor;
      usados[nome] = posicao + 1;
    }
  });

  contarPartes();
}

carregar();

// ---------- recadinho, "Salvar ficha" e "Apagar ficha" ----------

var recado = document.querySelector(".recado");
var relogioRecado = null;

function mostrarRecado(texto) {
  recado.textContent = texto;
  recado.classList.add("recado--visivel");
  clearTimeout(relogioRecado);
  relogioRecado = setTimeout(function () {
    recado.classList.remove("recado--visivel");
  }, 2500);
}

ficha.addEventListener("submit", function () {
  salvar();
  mostrarRecado("Ficha salva neste celular ✓");
});

ficha.querySelector(".ficha__apagar").addEventListener("click", function () {
  if (!confirm("Apagar toda a ficha deste celular?")) return;
  try {
    localStorage.removeItem(CHAVE);
  } catch (erro) {}
  ficha.reset(); // volta todos os campos para vazio
  while (listaRemedios.children.length > 1) {
    listaRemedios.lastElementChild.remove(); // tira as linhas extras de remédio
  }
  contarPartes();
  mostrarRecado("Ficha apagada");
});
