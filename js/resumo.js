// Resumo para a unidade: lê o que a pessoa marcou na ficha, escreve
// uma anamnese automática e mostra o QR Code que abre o PDF.
// Usa as peças do pdf-resumo.js (QR, pacote do link e desenho do PDF).

// ---------- 0. os formulários não recarregam a página ----------
// Sem isso, "Salvar ficha" abria o app de novo e a ficha se perdia.

document.querySelectorAll('form[action^="#"]').forEach(function (formulario) {
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    location.hash = formulario.getAttribute("action");
  });
});

// ---------- 1. ajudantes para ler a ficha ----------

// As opções marcadas de um grupo, já na "frase de anamnese"
// (o data-frase do HTML; se não tiver, o próprio texto em minúsculas).
function frasesMarcadas(nome) {
  var campos = document.querySelectorAll('.ficha input[name="' + nome + '"]:checked');
  return Array.prototype.map.call(campos, function (campo) {
    return campo.dataset.frase || campo.value.toLowerCase();
  });
}

// A primeira opção marcada de um grupo (para os de "escolha uma").
function fraseMarcada(nome) {
  return frasesMarcadas(nome)[0] || "";
}

// Se a opção "nada" do grupo (Não tenho, Nenhuma...) está marcada.
function marcouNada(nome) {
  return document.querySelector('.ficha input[name="' + nome + '"][data-nada]:checked') !== null;
}

// O que está escrito num campo (sem espaços nas pontas).
function escrito(nome) {
  var campo = document.querySelector('.ficha [name="' + nome + '"]');
  return campo ? campo.value.trim() : "";
}

// Tira os pedaços vazios de uma lista.
function semVazios(lista) {
  return lista.filter(function (item) { return item !== ""; });
}

// Junta do jeito que a gente fala: ["a", "b", "c"] vira "a, b e c".
function emLista(lista) {
  lista = semVazios(lista);
  if (lista.length <= 1) return lista.join("");
  return lista.slice(0, -1).join(", ") + " e " + lista[lista.length - 1];
}

// ---------- 2. a anamnese automática ----------
// Cada parte vira uma frase. O que a pessoa não marcou não aparece.

function fraseIdentificacao() {
  var nome = escrito("nome") || document.querySelector("#campo-nome").value.trim();
  var idade = escrito("idade");
  var anos = idade ? idade + (idade === "1" ? " ano" : " anos") : "";
  // o tipo de sangue fica como está escrito (O+, e não o+)
  var marcado = document.querySelector('.ficha input[name="sangue"]:checked');
  var sangue = marcado && marcado.value !== "Não sei" ? "tipo sanguíneo " + marcado.value : "";

  // "Paciente Maria, 68 anos..." / "Paciente de 68 anos..." / "Tipo sanguíneo O+."
  if (nome) return "Paciente " + semVazios([nome, anos, sangue]).join(", ") + ".";
  if (anos) return "Paciente de " + semVazios([anos, sangue]).join(", ") + ".";
  if (sangue) return "T" + sangue.slice(1) + ".";
  return "";
}

function fraseQueixas() {
  var queixas = frasesMarcadas("queixa").concat(escrito("queixa-outra"));
  if (emLista(queixas) === "") return "";
  var detalhes = semVazios([fraseMarcada("queixa-desde"), fraseMarcada("queixa-forca"), fraseMarcada("queixa-evolucao")]);
  var frase = "Procura a unidade com queixa de " + emLista(queixas);
  if (detalhes.length > 0) frase = frase + ", " + detalhes.join(", ");
  return frase + ".";
}

function fraseDoencas() {
  if (marcouNada("doenca")) return "Nega comorbidades.";
  var doencas = emLista(frasesMarcadas("doenca").concat(escrito("doenca-outra")));
  return doencas ? "Comorbidades: " + doencas + "." : "";
}

function fraseHistorico() {
  var cirurgias = escrito("cirurgias");
  var historico = frasesMarcadas("historico").filter(function (f) { return f !== "nenhuma"; });
  if (cirurgias) historico.push("cirurgia prévia (" + cirurgias + ")");
  return historico.length > 0 ? "Histórico: " + historico.join("; ") + "." : "";
}

function fraseRemedios() {
  if (marcouNada("remedio-nenhum")) return "Não faz uso de medicamentos.";
  var lista = [];
  document.querySelectorAll(".remedio").forEach(function (remedio) {
    var nome = remedio.querySelector('[name="remedio-nome"]').value.trim();
    if (nome === "") return;
    var dose = remedio.querySelector('[name="remedio-dose"]').value.trim();
    var vezes = remedio.querySelector('[name="remedio-vezes"]').value;
    lista.push(semVazios([semVazios([nome, dose]).join(" "), vezes]).join(", "));
  });
  return lista.length > 0 ? "Em uso de " + lista.join("; ") + "." : "";
}

function fraseAlergias() {
  if (marcouNada("alergia")) return "Nega alergias.";
  var alergias = emLista(frasesMarcadas("alergia").concat(escrito("alergia-outra")));
  if (alergias === "") return "";
  var reacao = emLista(frasesMarcadas("reacao"));
  return "Alergia a " + alergias + (reacao ? " (reação: " + reacao + ")" : "") + ".";
}

function fraseVacinas() {
  var situacao = fraseMarcada("vacina-em-dia");
  var tomou = emLista(frasesMarcadas("vacina").concat(escrito("vacina-outra")));
  if (situacao === "" && tomou === "") return "";
  var frase = "Vacinação" + (situacao ? " " + situacao : "");
  if (tomou) frase = frase + (situacao ? "; " : ": ") + "já tomou " + tomou;
  return frase + ".";
}

function fraseAjuda() {
  var ajuda = emLista(frasesMarcadas("ajuda").filter(function (f) { return f !== "não preciso"; }));
  return ajuda ? "Precisa de " + ajuda + " no atendimento." : "";
}

// Junta as frases na ordem de uma anamnese: quem é, o que sente,
// o que já tem, o que toma, alergias, vacinas e ajuda.
function escreverAnamnese() {
  return semVazios([
    fraseIdentificacao(),
    fraseQueixas(),
    fraseDoencas(),
    fraseHistorico(),
    fraseRemedios(),
    fraseAlergias(),
    fraseVacinas(),
    fraseAjuda()
  ]).join(" ");
}

function lerContato() {
  var parentesco = escrito("contato-parentesco");
  var quem = semVazios([escrito("contato-nome"), parentesco ? "(" + parentesco + ")" : ""]).join(" ");
  return semVazios([quem, escrito("contato-tel")]).join(" · ");
}

// O lugar indicado vem da tela de resultado; a unidade, da lista do mapa.
var TIPO_NO_MAPA = { ubs: "ubs", upa: "upa", emergencia: "hospital" };

function lerLugar() {
  var cartao = document.querySelector("#resultado .resultado");
  var nivel = ["casa", "ubs", "upa", "emergencia"].find(function (n) {
    return cartao.classList.contains("resultado--" + n);
  });
  var lugar = { nivel: nivel, titulo: document.querySelector("#titulo-resultado").textContent.trim(), unidade: "" };
  var unidade = document.querySelector("#mapa .unidade--" + TIPO_NO_MAPA[nivel]);
  if (unidade) {
    lugar.unidade = semVazios([
      unidade.querySelector("b").textContent.trim(),
      unidade.querySelector("small").textContent.trim()
    ]).join(" · ");
  }
  return lugar;
}

function lerTudo() {
  var anamnese = escreverAnamnese();
  return {
    data: new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }),
    lugar: lerLugar(),
    anamnese: anamnese,
    contato: lerContato(),
    fichaVazia: anamnese === ""
  };
}

// ---------- 3. a tela do resumo ----------
// (o QR, o pacote do link e o desenho do PDF ficam no pdf-resumo.js)

var tela = document.querySelector("#resumo");
var CORES_CSS = { casa: "--casa", ubs: "--ubs", upa: "--upa", emergencia: "--emergencia" };
var atual = null; // o último resumo montado (para o PDF)

// "async": esta receita tem uma parte que demora um pouquinho
// (comprimir os dados), e o "await" espera ela terminar.
async function montarResumo() {
  var lido = lerTudo();
  // só o que vai para o PDF (o resto fica no celular)
  var dados = { data: lido.data, lugar: lido.lugar, anamnese: lido.anamnese, contato: lido.contato };
  var link = linkDoPDF(await empacotar(dados));
  var qr = criarQR(link); // o QR leva o link que abre o PDF
  atual = { dados: dados, qr: qr, link: link };

  tela.querySelector(".resumo__cartao").style.setProperty("--cor", "var(" + CORES_CSS[dados.lugar.nivel] + ")");
  tela.querySelector(".resumo__lugar").textContent = dados.lugar.titulo;
  tela.querySelector(".resumo__unidade").textContent = dados.lugar.unidade;
  tela.querySelector(".resumo__qr").innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  tela.querySelector(".resumo__vazia").hidden = !lido.fichaVazia;

  // textContent (e não innerHTML): o texto vem do que a pessoa digitou
  tela.querySelector(".resumo__anamnese").hidden = lido.fichaVazia;
  tela.querySelector(".resumo__texto").textContent = dados.anamnese;
  tela.querySelector(".resumo__contato").textContent = dados.contato ? "Contato de emergência: " + dados.contato : "";
}

function aoTrocarTela() {
  if (location.hash === "#resumo") montarResumo();
}

window.addEventListener("hashchange", aoTrocarTela);
aoTrocarTela();

// ---------- 4. os botões ----------

var NOME_DO_ARQUIVO = "resumo-souin.pdf";

tela.querySelector('[data-acao="baixar"]').addEventListener("click", function () {
  if (!atual) return; // o resumo ainda está sendo montado
  criarPDF(atual.dados, atual.qr).save(NOME_DO_ARQUIVO);
});

tela.querySelector('[data-acao="compartilhar"]').addEventListener("click", function () {
  if (!atual) return;
  var pdf = criarPDF(atual.dados, atual.qr);
  var arquivo = new File([pdf.output("blob")], NOME_DO_ARQUIVO, { type: "application/pdf" });

  // No celular: abre o menu de compartilhar (WhatsApp, e-mail...).
  // Onde não dá para compartilhar arquivo, baixa o PDF.
  if (navigator.canShare && navigator.canShare({ files: [arquivo] })) {
    navigator.share({ files: [arquivo], title: "Resumo para a unidade" }).catch(function () {});
  } else {
    pdf.save(NOME_DO_ARQUIVO);
  }
});
