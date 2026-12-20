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

// O nome do paciente: o da ficha. Se estiver vazio, o nome dado na entrada,
// menos quando a conversa disse que o atendimento é para outra pessoa.
function nomeDoPaciente() {
  if (escrito("nome")) return escrito("nome");
  if (ficha.dataset.paraOutra) return "";
  return document.querySelector("#campo-nome").value.trim();
}

function fraseIdentificacao() {
  var nome = nomeDoPaciente();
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

// ---------- 2b. o "Resumo da Annie": a lista curta, igual à do site ----------
// Aqui vão as palavras que a pessoa marcou (e não os termos médicos).

// As opções marcadas de um grupo, sem a opção "nada" (Não tenho, Nenhuma...).
function valoresMarcados(nome) {
  var campos = document.querySelectorAll('.ficha input[name="' + nome + '"]:checked:not([data-nada])');
  return Array.prototype.map.call(campos, function (campo) {
    return campo.value;
  });
}

// Só a primeira opção fica com letra maiúscula: "Febre e falta de ar".
function minusculasDepois(lista) {
  return lista.map(function (item, posicao) {
    return posicao === 0 ? item : item.toLowerCase();
  });
}

// Junta as opções e o "outro" escrito; se marcou "nada", usa a frase do nada.
function listaOuNada(nome, outro, fraseNada) {
  if (marcouNada(nome)) return fraseNada;
  return emLista(minusculasDepois(valoresMarcados(nome)).concat(escrito(outro)));
}

// os sinais de alerta (as queixas com data-alerta na ficha, que mostram o aviso vermelho)
var ALERTAS = ["Dor no peito", "Falta de ar", "Desmaio ou confusão", "Rosto torto ou fala enrolada", "Sangramento que não para"];
var SEM_RESPOSTA = "Não informado";

function itensDoResumo() {
  var nome = nomeDoPaciente();
  var idade = escrito("idade");
  var anos = idade ? idade + (idade === "1" ? " ano" : " anos") : "";
  var paraQuem = semVazios([nome, anos]).join(", ");

  var queixas = valoresMarcados("queixa").concat(escrito("queixa-outra"));
  var sente = emLista(minusculasDepois(valoresMarcados("queixa")).concat(escrito("queixa-outra")));
  if (sente) {
    var detalhes = [valoresMarcados("queixa-desde")[0], valoresMarcados("queixa-forca")[0], valoresMarcados("queixa-evolucao")[0]];
    detalhes = semVazios(detalhes.map(function (d) { return d ? d.toLowerCase() : ""; }));
    sente = semVazios([sente].concat(detalhes)).join(", ");
  }

  var alertas = queixas.filter(function (q) { return ALERTAS.indexOf(q) !== -1; });

  var sangue = valoresMarcados("sangue")[0] || "";

  var remedios = [];
  document.querySelectorAll(".remedio").forEach(function (remedio) {
    var nomeRemedio = remedio.querySelector('[name="remedio-nome"]').value.trim();
    if (nomeRemedio === "") return;
    var dose = remedio.querySelector('[name="remedio-dose"]').value.trim();
    var vezes = remedio.querySelector('[name="remedio-vezes"]').value;
    remedios.push(semVazios([nomeRemedio, dose]).join(" ") + (vezes ? " (" + vezes + ")" : ""));
  });
  var remedio = marcouNada("remedio-nenhum") ? "Não toma remédio" : remedios.join("; ");

  var historico = valoresMarcados("historico").concat(escrito("cirurgias"));
  var vacinas = semVazios([valoresMarcados("vacina-em-dia")[0] || "", emLista(valoresMarcados("vacina").concat(escrito("vacina-outra")))]).join("; ");

  // [rótulo, resposta]. As 5 primeiras sempre aparecem (como no site);
  // as outras só aparecem se a pessoa preencheu.
  var itens = [
    ["Para quem", paraQuem || SEM_RESPOSTA],
    ["O que sente", sente || SEM_RESPOSTA],
    ["Sinais de alerta", alertas.length > 0 ? emLista(alertas) : SEM_ALERTA],
    ["Tipo sanguíneo", sangue || SEM_RESPOSTA],
    ["Alergia", listaOuNada("alergia", "alergia-outra", "Não tem") || SEM_RESPOSTA],
    ["Remédios", remedio],
    ["Comorbidades", listaOuNada("doenca", "doenca-outra", "Nenhuma")],
    ["Cirurgias e internações", marcouNada("historico") ? "Nenhuma" : emLista(historico)],
    ["Vacinas", vacinas],
    ["Ajuda no atendimento", emLista(valoresMarcados("ajuda"))],
    ["Contato de emergência", lerContato()]
  ];
  return itens.filter(function (item, posicao) {
    return posicao < 5 || item[1] !== "";
  });
}

// ---------- 2c. o melhor lugar, pela própria ficha ----------
// Não depende da conversa com a Annie: olha as queixas que a pessoa marcou.
// É uma regra simples e cuidadosa (não é diagnóstico).

var TITULOS = {
  casa: "Cuide-se em casa",
  ubs: "Procure a UBS",
  upa: "Vá à UPA 24h",
  emergencia: "Ligue 192 ou vá à emergência"
};
var TIPO_NO_MAPA = { ubs: "ubs", upa: "upa", emergencia: "hospital" };

// Decide o nível e o porquê, do mais grave para o mais leve.
function escolherNivel() {
  var queixas = valoresMarcados("queixa");
  var temOutra = escrito("queixa-outra") !== "";
  var desde = valoresMarcados("queixa-desde")[0] || "";
  var forca = valoresMarcados("queixa-forca")[0] || "";
  var evolucao = valoresMarcados("queixa-evolucao")[0] || "";
  var idade = parseInt(escrito("idade"), 10); // NaN se estiver vazio

  var alertas = queixas.filter(function (q) { return ALERTAS.indexOf(q) !== -1; });
  if (alertas.length > 0) {
    return ["emergencia", "Você marcou " + emLista(alertas).toLowerCase() + ", que pode ser emergência."];
  }
  if (forca === "Forte") return ["upa", "Você marcou que o que sente está forte."];
  if (queixas.indexOf("Machucado ou corte") !== -1) return ["upa", "Machucado ou corte precisa ser visto logo."];
  if (queixas.length === 0 && !temOutra) {
    return ["ubs", "Sem queixa marcada: a UBS cuida das consultas e do acompanhamento."];
  }
  if (desde === "Há semanas") {
    return ["ubs", "O que você sente já dura semanas: vale uma consulta na UBS."];
  }
  var idadeComum = isNaN(idade) || (idade >= 2 && idade < 60);
  if (forca === "Leve" && evolucao !== "Piorando" && idadeComum) {
    return ["casa", "Queixa leve e sem sinais de alerta. Se piorar, procure a UBS."];
  }
  return ["ubs", "Queixa sem sinais de alerta: a UBS do bairro cuida disso."];
}

// As unidades são fictícias (sem localização de verdade), então a unidade
// é SORTEADA entre as do tipo certo. O sorteio vale a visita inteira:
// editar a ficha não troca a unidade; uma pessoa nova ganha outro sorteio.
var sorteadas = {}; // tipo -> unidade sorteada nesta visita

// Ficha limpa (ao entrar, depois de gerar ou "Apagar ficha") = ficha nova =
// novo sorteio e novo atendimento no histórico.
ficha.addEventListener("reset", function () {
  sorteadas = {};
  idAtendimento = null;
  fichaDaAnnie = false;
  ficha.querySelector(".ficha__editando").hidden = true;
  delete ficha.dataset.paraOutra; // ficha nova: ainda não se sabe para quem é
});

// Quem tem menos de 14 anos é criança (pode ir ao Hospital Infantil).
function eCrianca() {
  var idade = parseInt(escrito("idade"), 10);
  return !isNaN(idade) && idade < 14;
}

// Criança e adulto têm sorteios separados.
function chaveDoSorteio(tipo) {
  return tipo + (eCrianca() ? "-crianca" : "");
}

function sortearUnidade(tipo) {
  var chave = chaveDoSorteio(tipo);
  if (!sorteadas[chave]) {
    var opcoes = Array.from(document.querySelectorAll("#mapa .unidade--" + tipo));
    // unidade só para crianças (data-publico="crianca") não entra para adultos
    if (!eCrianca()) {
      opcoes = opcoes.filter(function (opcao) {
        return opcao.dataset.publico !== "crianca";
      });
    }
    if (opcoes.length === 0) return null;
    sorteadas[chave] = opcoes[Math.floor(Math.random() * opcoes.length)];
  }
  return sorteadas[chave];
}

function lugarPelaFicha() {
  var escolha = escolherNivel();
  var nivel = escolha[0];
  var lugar = { nivel: nivel, titulo: TITULOS[nivel], motivo: escolha[1], unidade: "" };
  var tipo = TIPO_NO_MAPA[nivel];
  var unidade = tipo ? sortearUnidade(tipo) : null; // em casa: nenhuma unidade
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
    lugar: lugarPelaFicha(),
    itens: itensDoResumo(),
    anamnese: anamnese,
    fichaVazia: anamnese === ""
  };
}

// ---------- 3. a tela do resumo ----------
// (o QR, o pacote do link e o desenho do PDF ficam no pdf-resumo.js)

var tela = document.querySelector("#resumo");
var CORES_CSS = { casa: "--casa", ubs: "--ubs", upa: "--upa", emergencia: "--emergencia" };
var atual = null; // o último resumo montado (para o PDF)

// A ficha gerada que está na tela: { id, dados, respostas, antigo }.
// Ela fica separada do formulário, que volta a ficar em branco.
var aberta = null;
var idAtendimento = null; // a ficha que está sendo editada (null = ficha nova)
var fichaDaAnnie = false; // a conversa acabou de preencher o formulário

// Transforma o que está no formulário em ficha gerada e limpa o formulário.
function gerarFicha() {
  var lido = lerTudo();
  // só o que vai para o PDF (o resto fica no celular)
  var dados = { data: lido.data, lugar: lido.lugar, itens: lido.itens, anamnese: lido.anamnese };
  if (lido.fichaVazia) {
    aberta = { id: null, dados: dados, respostas: null, antigo: false };
  } else {
    var nome = nomeDoPaciente(); // pode ter vindo da entrada do app
    var respostas = lerRespostas().map(function (r) {
      return r[0] === "nome" ? ["nome", nome] : r;
    });
    // editando: atualiza a mesma ficha no histórico; nova: entra outra
    var id = idAtendimento || novoIdAtendimento();
    salvarNoHistorico(id, dados, respostas);
    aberta = { id: id, dados: dados, respostas: respostas, antigo: false };
  }
  limparFicha();
}

ficha.addEventListener("submit", gerarFicha);

// Chamada pela tela do histórico: mostra um atendimento antigo no resumo.
function abrirDoHistorico(item) {
  aberta = { id: item.id, dados: item.dados, respostas: item.respostas, antigo: true };
  location.hash = "#resumo";
}

// "Editar minha ficha": as respostas da ficha gerada voltam ao formulário.
function editarAberta() {
  colocarRespostas(aberta.respostas); // limpa e preenche
  idAtendimento = aberta.id;
  // sem nome: não deixa entrar o nome de quem está usando o app agora
  if (!escrito("nome")) ficha.dataset.paraOutra = "1";
  // a mesma unidade de antes (só muda se o tipo de lugar mudar)
  var tipo = TIPO_NO_MAPA[aberta.dados.lugar.nivel];
  var nome = aberta.dados.lugar.unidade.split(" · ")[0];
  Array.from(document.querySelectorAll("#mapa .unidade--" + tipo)).forEach(function (unidade) {
    if (unidade.querySelector("b").textContent.trim() === nome) sorteadas[chaveDoSorteio(tipo)] = unidade;
  });
  ficha.querySelector(".ficha__editando").hidden = false;
}

// "async": esta receita tem uma parte que demora um pouquinho
// (comprimir os dados), e o "await" espera ela terminar.
async function montarResumo() {
  if (!aberta) gerarFicha(); // abriu direto aqui, sem ficha gerada
  var dados = aberta.dados;
  var fichaVazia = !aberta.id;
  mostrarModo(aberta.antigo, dados.data);
  tela.querySelector(".resumo__editar").hidden = !aberta.respostas; // fichas de antes não têm as respostas
  lembrarResumoNaTela(fichaVazia ? null : aberta);
  var link = linkDoPDF(await empacotar(dados));
  var qr = criarQR(link); // o QR leva o link que abre o PDF
  atual = { dados: dados, qr: qr, link: link };

  tela.querySelector(".resumo__cartao").style.setProperty("--cor", "var(" + CORES_CSS[dados.lugar.nivel] + ")");
  tela.querySelector(".resumo__lugar").textContent = dados.lugar.titulo;
  tela.querySelector(".resumo__unidade").textContent = dados.lugar.unidade;
  tela.querySelector(".resumo__motivo").textContent = dados.lugar.motivo;
  // "Ver no mapa" abre o mapa filtrado no tipo do lugar (em casa: a UBS, se piorar)
  tela.querySelector(".resumo__mapa").dataset.filtro = TIPO_NO_MAPA[dados.lugar.nivel] || "ubs";
  tela.querySelector(".resumo__qr").innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  tela.querySelector(".resumo__vazia").hidden = !fichaVazia;

  // textContent (e não innerHTML): o texto vem do que a pessoa digitou
  tela.querySelector(".resumo__anamnese").hidden = fichaVazia;
  tela.querySelector(".resumo__texto").textContent = dados.anamnese;
  tela.querySelector(".resumo__itens").hidden = fichaVazia;
  mostrarItens(tela.querySelector(".resumo__lista"), dados.itens);
}

// Resumo de agora x atendimento antigo: muda os textos e o "voltar".
function mostrarModo(antigo, data) {
  var voltar = tela.querySelector(".voltar-redondo");
  voltar.href = antigo ? "#historico" : "#inicio";
  voltar.setAttribute("aria-label", antigo ? "Voltar para o histórico" : "Voltar para o início");
  tela.querySelector(".resumo__topo p").textContent = antigo
    ? "Atendimento de " + data
    : "Feito agora, com a sua ficha";
  tela.querySelector(".resumo__rotulo").textContent = antigo
    ? "Lugar indicado"
    : "Melhor lugar para ir agora";
}

// Atualizar a página zera a ficha (cada entrada começa em branco). Para o
// resumo na tela não virar outro (outra UBS), ele fica lembrado só
// enquanto a aba estiver aberta (sessionStorage) e volta igualzinho.
var CHAVE_RESUMO_NA_TELA = "souin-resumo-na-tela";

function lembrarResumoNaTela(gerada) {
  try {
    if (gerada) sessionStorage.setItem(CHAVE_RESUMO_NA_TELA, JSON.stringify(gerada));
    else sessionStorage.removeItem(CHAVE_RESUMO_NA_TELA);
  } catch (erro) {
    // navegador que não deixa guardar: segue sem lembrar
  }
}

function resumoLembrado() {
  try {
    var gerada = JSON.parse(sessionStorage.getItem(CHAVE_RESUMO_NA_TELA));
    return gerada && gerada.dados ? gerada : null;
  } catch (erro) {
    return null;
  }
}

function aoTrocarTela() {
  if (location.hash === "#resumo") {
    if (fichaDaAnnie) gerarFicha(); // a conversa terminou: vira ficha gerada
    montarResumo();
  }
  // abriu a ficha pelo menu depois da conversa: começa em branco
  if (location.hash === "#ficha" && fichaDaAnnie) limparFicha();
}

window.addEventListener("hashchange", aoTrocarTela);
// abriu (ou atualizou) a página já no resumo: mostra o mesmo de antes
if (location.hash === "#resumo") aberta = resumoLembrado();
aoTrocarTela();

// ---------- 4. os botões ----------

tela.querySelector(".resumo__editar").addEventListener("click", editarAberta);
tela.querySelector(".resumo__nova").addEventListener("click", limparFicha);
ficha.querySelector(".ficha__nova").addEventListener("click", function () {
  limparFicha(); // a ficha já gerada continua guardada no histórico
  mostrarRecado("Ficha nova, em branco");
});

// Estava editando, saiu e tocou em "Ficha" no menu: começa uma nova.
document.querySelector('.menu__item[href="#ficha"]').addEventListener("click", function () {
  if (idAtendimento && location.hash !== "#ficha") limparFicha();
});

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
