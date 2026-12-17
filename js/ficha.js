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
  // tudo preenchido: o CSS faz um brilho passar pela barra
  progresso.classList.toggle("progresso--completo", feitas === grupos.length);
  atualizarResumos(); // o que aparece em cada parte fechada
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

// ---------- cada parte da ficha abre e fecha ----------
// Fechada, a parte mostra só o título e o que já foi marcado ou escrito.
// Só uma fica aberta por vez, para a ficha não virar uma lista enorme.

// "Febre, Tosse, Há 1 ou 2 dias": tudo o que foi marcado ou escrito na parte
function resumoDoGrupo(grupo) {
  var partes = [];
  grupo.querySelectorAll("input:checked").forEach(function (campo) {
    partes.push(campo.value);
  });
  grupo.querySelectorAll(CAMPOS).forEach(function (campo) {
    if (campo.value.trim() === "") return;
    partes.push(campo.tagName === "SELECT" ? campo.selectedOptions[0].textContent.trim() : campo.value.trim());
  });
  return partes.join(", ");
}

function atualizarResumos() {
  grupos.forEach(function (grupo) {
    var resumo = grupo.querySelector(".ficha__resumo");
    if (resumo) resumo.textContent = resumoDoGrupo(grupo) || "Toque para preencher";
  });
}

function abrirGrupo(grupo, abrir) {
  grupo.classList.toggle("ficha__grupo--aberto", abrir);
  grupo.querySelector(".ficha__abrir").setAttribute("aria-expanded", abrir ? "true" : "false");
}

// O título de cada parte vira um botão: ícone, nome, resumo e a setinha.
grupos.forEach(function (grupo) {
  var legenda = grupo.querySelector("legend");
  var icone = legenda.querySelector(".ficha__icone");
  var nome = document.createElement("b");
  nome.textContent = legenda.textContent.trim();
  var resumo = document.createElement("span");
  resumo.className = "ficha__resumo";
  var textos = document.createElement("span");
  textos.className = "ficha__textos";
  textos.append(nome, resumo);
  var seta = document.createElement("span");
  seta.className = "ficha__seta";
  seta.setAttribute("aria-hidden", "true");

  var botao = document.createElement("button");
  botao.type = "button";
  botao.className = "ficha__abrir";
  botao.append(icone, textos, seta);
  legenda.replaceChildren(botao);

  botao.addEventListener("click", function () {
    var abrir = !grupo.classList.contains("ficha__grupo--aberto");
    grupos.forEach(function (outra) { abrirGrupo(outra, false); }); // fecha as outras
    abrirGrupo(grupo, abrir);
    if (abrir) grupo.scrollIntoView({ block: "start", behavior: "smooth" });
  });
  abrirGrupo(grupo, false);
});
abrirGrupo(grupos[0], true); // "Sobre você" já começa aberta

// ---------- a ficha começa sempre em branco ----------
// A ficha não fica guardada: cada pessoa que entra encontra a ficha vazia.
// (Os resumos prontos ficam no histórico de atendimentos: historico.js.)

// Apaga a ficha que versões antigas do app guardavam no aparelho.
try {
  localStorage.removeItem("souin-ficha");
} catch (erro) {
  // navegador que não deixa usar o localStorage: não tinha nada guardado
}

// Deixa todos os campos vazios e só uma linha de remédio.
function limparFicha() {
  ficha.reset(); // volta todos os campos para vazio
  while (listaRemedios.children.length > 1) {
    listaRemedios.lastElementChild.remove(); // tira as linhas extras de remédio
  }
  contarPartes();
}

// "pageshow": a página apareceu na tela, inclusive pelo "voltar" do navegador,
// que às vezes mostra a página do jeito que estava, com os dados de antes.
window.addEventListener("pageshow", function (evento) {
  if (evento.persisted) limparFicha(); // persisted = voltou pelo "voltar"
});
limparFicha();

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
  mostrarRecado("Resumo pronto ✓");
});

ficha.querySelector(".ficha__apagar").addEventListener("click", function () {
  if (!confirm("Apagar tudo o que foi preenchido?")) return;
  limparFicha();
  mostrarRecado("Ficha apagada");
});
