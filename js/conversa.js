// Conversa de verdade com a Annie: uma pergunta por vez. No fim, as
// respostas marcam a ficha, e a regra da ficha (resumo.js) escolhe o lugar.
// Assim a Annie e o resumo com QR Code dizem sempre o mesmo lugar.

var telaConversa = document.querySelector("#conversa");
var chat = telaConversa.querySelector(".chat");
var areaRespostas = telaConversa.querySelector(".respostas");
var semAnimacao = matchMedia("(prefers-reduced-motion: reduce)").matches;
var TEMPO_DIGITANDO = semAnimacao ? 0 : 900; // a Annie "digitando" (em milésimos)

// As opções vêm da própria ficha: o que a Annie pergunta é o que a ficha guarda.
function opcoesDaFicha(nome) {
  return Array.from(ficha.querySelectorAll('input[name="' + nome + '"]')).map(function (campo) {
    return campo.value;
  });
}

function queixasComuns() {
  return Array.from(ficha.querySelectorAll('input[name="queixa"]:not([data-alerta])')).map(function (campo) {
    return campo.value;
  });
}

// ---------- 1. o roteiro ----------
// Cada passo: o que a Annie fala e como a pessoa responde.
// "vai" = próximo passo; "fim" = como a conversa termina.

var PASSOS = {
  inicio: {
    fala: function () {
      var primeiro = nomeAgora.split(" ")[0];
      return "Oi" + (primeiro ? ", " + primeiro : "") + "! O que te traz aqui hoje?";
    },
    opcoes: [
      { texto: "Estou sentindo alguma coisa no corpo", valor: "corpo", vai: "quem" },
      { texto: "Estou mal emocionalmente", valor: "mente", vai: "mente_risco" }
    ]
  },
  quem: {
    fala: "Para quem é o atendimento?",
    opcoes: [
      { texto: "Para mim", valor: "mim", vai: "idade" },
      { texto: "Para outra pessoa", valor: "outra", vai: "nome_outro" }
    ]
  },
  nome_outro: {
    fala: "Como se chama essa pessoa?",
    tipo: "texto",
    dica: "Nome da pessoa",
    vai: "idade"
  },
  idade: {
    fala: function (r) {
      return r.quem === "outra" ? "Quantos anos essa pessoa tem?" : "Quantos anos você tem?";
    },
    nota: "Para bebê com menos de 1 ano, escreva 0.",
    tipo: "numero",
    dica: "Idade",
    vai: "alerta"
  },
  alerta: {
    fala: "Agora é importante: tem algum destes sinais neste momento?",
    lista: function () { return ALERTAS; }, // a lista de alerta do resumo.js
    opcoes: [
      { texto: "Sim, tem algum", valor: "sim", forte: true, vai: "qual_alerta" },
      { texto: "Não, nenhum", valor: "nao", vai: "queixas" }
    ]
  },
  qual_alerta: {
    fala: "Qual deles? Toque no sinal.",
    opcoes: function () {
      return ALERTAS.map(function (alerta) {
        return { texto: alerta, valor: alerta, forte: true, fim: "ficha" };
      });
    }
  },
  queixas: {
    fala: function (r) {
      return (r.quem === "outra" ? "O que essa pessoa está sentindo?" : "O que você está sentindo?") + " Pode tocar em mais de um.";
    },
    tipo: "varias",
    vai: "desde"
  },
  desde: {
    fala: function (r) {
      return r.quem === "outra" ? "Desde quando essa pessoa sente isso?" : "Desde quando você sente isso?";
    },
    opcoes: function () { return emOpcoes(opcoesDaFicha("queixa-desde"), { vai: "forca" }); }
  },
  forca: {
    fala: function (r) {
      return r.quem === "outra" ? "Quão forte está o que essa pessoa sente?" : "Quão forte está o que você sente?";
    },
    opcoes: function () { return emOpcoes(opcoesDaFicha("queixa-forca"), { vai: "evolucao" }); }
  },
  evolucao: {
    fala: "Está melhorando, igual ou piorando?",
    opcoes: function () { return emOpcoes(opcoesDaFicha("queixa-evolucao"), { fim: "ficha" }); }
  },
  mente_risco: {
    fala: "Sinto muito que esteja difícil. Posso te perguntar uma coisa importante? Você está pensando em se machucar ou em tirar a própria vida?",
    nota: "Pode responder com sinceridade. Ninguém está te julgando.",
    opcoes: [
      { texto: "Sim, estou pensando nisso", valor: "sim", forte: true, fim: "mente_crise" },
      { texto: "Não, mas está difícil", valor: "nao", vai: "mente_tempo" }
    ]
  },
  mente_tempo: {
    fala: "Isso atrapalha o seu dia a dia há mais de 2 semanas?",
    nota: "Por exemplo: sono, apetite, trabalho, estudo ou vontade de ver as pessoas.",
    opcoes: [
      { texto: "Sim, já faz tempo", valor: "sim", fim: "mente_caps" },
      { texto: "Não, é mais recente", valor: "nao", fim: "mente_acolhe" }
    ]
  }
};

// ["Leve", "Forte"] vira [{ texto: "Leve", valor: "Leve", vai: ... }, ...]
function emOpcoes(lista, destino) {
  return lista.map(function (item) {
    return Object.assign({ texto: item, valor: item }, destino);
  });
}

// Os finais de saúde mental (textos do roteiro antigo). Não mexem na ficha.
var FINAIS_MENTE = {
  mente_crise: {
    fala: "Você não precisa passar por isso sem ajuda. Converse agora com alguém preparado para te ouvir: o CVV atende pelo 188, de graça, 24 horas. Se estiver em perigo agora, ligue 192.",
    ligar: [["188", "Ligar para o CVV (188)", true], ["192", "Ligar para o SAMU (192)", false]]
  },
  mente_caps: {
    fala: "Sofrimento que dura semanas merece cuidado, e o SUS tem esse cuidado. Procure a UBS e conte como você está: ela encaminha para psicólogo ou para o CAPS (Centro de Atenção Psicossocial). Se quiser conversar agora, o CVV atende pelo 188.",
    ligar: [["188", "Conversar com o CVV (188)", false]]
  },
  mente_acolhe: {
    fala: "Dias difíceis acontecem. Converse com alguém de confiança e cuide do básico: dormir, comer e sair um pouco de casa já ajudam. Se continuar por mais de 2 semanas, procure a UBS.",
    ligar: [["188", "Conversar com o CVV (188)", false]]
  }
};

function valorDe(item, r) {
  return typeof item === "function" ? item(r) : item;
}

// ---------- 2. o estado: a lista de respostas ----------
// Cada resposta: { passo, valor, texto, vai, fim }. "Voltar" = tirar a última.

var respostas = [];
var lugarFinal = null; // o lugar escolhido pela ficha no fim da conversa
var vez = 0; // muda a cada desenho, para cancelar a "digitação" antiga

// { quem: "outra", idade: "30", ... }: as respostas pelo nome do passo
function respostasPorPasso() {
  var mapa = {};
  respostas.forEach(function (r) { mapa[r.passo] = r.valor; });
  return mapa;
}

function passoAtual() {
  var ultima = respostas[respostas.length - 1];
  return ultima ? ultima.vai : "inicio";
}

function fimAtual() {
  var ultima = respostas[respostas.length - 1];
  return ultima ? ultima.fim : null;
}

function totalDePerguntas() {
  var r = respostasPorPasso();
  if (r.inicio === "mente") return 3;
  return r.quem === "outra" ? 9 : 8;
}

// ---------- 3. responder ----------

function responder(passo, valor, texto, destino) {
  respostas.push({ passo: passo, valor: valor, texto: texto, vai: destino.vai, fim: destino.fim });
  if (destino.fim === "ficha") {
    aplicarNaFicha();
    fichaDaAnnie = true; // resumo.js: gerar ao ver o resumo, limpar ao sair
    lugarFinal = lugarPelaFicha(); // a mesma regra (e o mesmo sorteio) do resumo
  }
  desenhar(true);
  if (destino.fim === "ficha" && lugarFinal.nivel === "emergencia") {
    location.hash = "#emergencia"; // sinal de alerta: direto para o 192
  }
}

// ---------- 4. marcar a ficha com as respostas ----------

function marcarGrupo(nome, valores) {
  ficha.querySelectorAll('input[name="' + nome + '"]').forEach(function (campo) {
    campo.checked = valores.indexOf(campo.value) !== -1;
  });
}

function aplicarNaFicha() {
  var r = respostasPorPasso();
  var queixas = r.queixas || { lista: [], outra: "" };
  marcarGrupo("queixa", r.qual_alerta ? [r.qual_alerta] : queixas.lista);
  ficha.querySelector('[name="queixa-outra"]').value = r.qual_alerta ? "" : queixas.outra;
  marcarGrupo("queixa-desde", r.desde ? [r.desde] : []);
  marcarGrupo("queixa-forca", r.forca ? [r.forca] : []);
  marcarGrupo("queixa-evolucao", r.evolucao ? [r.evolucao] : []);
  ficha.querySelector('[name="idade"]').value = r.idade;
  if (r.quem === "outra") {
    ficha.querySelector('[name="nome"]').value = r.nome_outro || "";
    ficha.dataset.paraOutra = "1"; // o resumo não usa o nome de quem abriu o app
  } else {
    ficha.querySelector('[name="nome"]').value = nomeAgora;
    delete ficha.dataset.paraOutra;
  }
  contarPartes(); // atualiza a contagem "X de 10 partes" (ficha.js)
}

// ---------- 5. desenhar o chat ----------

function criar(tag, classe, texto) {
  var elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto; // textContent: seguro
  return elemento;
}

function balaoDaAnnie(passo, r) {
  var balao = criar("div", "balao");
  balao.append(criar("p", "", valorDe(passo.fala, r)));
  if (passo.lista) {
    var lista = criar("ul", "balao__lista");
    valorDe(passo.lista, r).forEach(function (item) { lista.append(criar("li", "", item)); });
    balao.append(lista);
  }
  if (passo.nota) balao.append(criar("p", "balao__nota", passo.nota));
  return balao;
}

function desenhar(animar) {
  vez = vez + 1;
  var minhaVez = vez;
  var r = respostasPorPasso();
  chat.replaceChildren();
  areaRespostas.replaceChildren();

  // o que já foi conversado: pergunta da Annie + a minha resposta
  respostas.forEach(function (resposta, i) {
    var anteriores = {};
    respostas.slice(0, i).forEach(function (a) { anteriores[a.passo] = a.valor; });
    chat.append(balaoDaAnnie(PASSOS[resposta.passo], anteriores));
    chat.append(criar("p", "balao balao--eu", resposta.texto));
  });
  var minha = chat.lastElementChild;
  if (animar && minha) minha.classList.add("balao--novo");

  mostrarProgresso();

  // a próxima fala da Annie: a pergunta da vez ou o fim
  var fim = fimAtual();
  var balao = fim ? balaoDoFim(fim) : balaoDaAnnie(PASSOS[passoAtual()], r);
  balao.append(criar("button", "balao__ouvir", "🔊 Ouvir"));
  balao.querySelector(".balao__ouvir").type = "button";

  function mostrarFala() {
    if (minhaVez !== vez) return; // a conversa mudou enquanto a Annie "digitava"
    var digitando = chat.querySelector(".digitando");
    if (digitando) digitando.remove();
    if (animar) balao.classList.add("balao--novo");
    chat.append(balao);
    if (fim) mostrarBotoesDoFim(fim);
    else mostrarRespostas(passoAtual());
    if (animar) rolarParaBaixo();
  }

  if (animar && TEMPO_DIGITANDO > 0) {
    var digitando = criar("p", "balao digitando balao--novo");
    digitando.setAttribute("aria-hidden", "true");
    digitando.append(criar("span"), criar("span"), criar("span"));
    chat.append(digitando);
    rolarParaBaixo();
    setTimeout(mostrarFala, TEMPO_DIGITANDO);
  } else {
    mostrarFala();
  }
}

function rolarParaBaixo() {
  window.scrollTo({ top: document.body.scrollHeight, behavior: semAnimacao ? "auto" : "smooth" });
}

function mostrarProgresso() {
  var total = totalDePerguntas();
  var texto = telaConversa.querySelector(".progresso__texto");
  var barra = telaConversa.querySelector(".progresso");
  if (fimAtual()) {
    texto.textContent = "Pronto!";
    barra.style.setProperty("--feito", "100%");
    return;
  }
  var numero = Math.min(respostas.length + 1, total);
  texto.textContent = "Pergunta " + numero + " de " + total;
  barra.style.setProperty("--feito", Math.round((respostas.length / total) * 100) + "%");
}

// ---------- 6. as formas de responder ----------

function botaoDeResposta(texto, classe) {
  var botao = criar("button", "resposta" + (classe ? " " + classe : ""), texto);
  botao.type = "button";
  areaRespostas.append(botao);
  return botao;
}

function mostrarRespostas(id) {
  var passo = PASSOS[id];
  if (passo.tipo === "numero" || passo.tipo === "texto") return campoDeDigitar(id, passo);
  if (passo.tipo === "varias") return escolherVarias(id);
  valorDe(passo.opcoes).forEach(function (opcao) {
    var botao = botaoDeResposta(opcao.texto, opcao.forte ? "resposta--forte" : "");
    // para o 🎤: sim e não
    if (opcao.valor === "sim" || opcao.valor === "nao") botao.dataset.resposta = opcao.valor;
    botao.addEventListener("click", function () {
      responder(id, opcao.valor, opcao.texto, opcao);
    });
  });
}

// idade (número) ou nome da outra pessoa (texto)
function campoDeDigitar(id, passo) {
  var formulario = criar("form", "conversa__digitar");
  var campo = criar("input");
  campo.name = "conversa-" + id;
  campo.placeholder = passo.dica;
  campo.autocomplete = "off";
  if (passo.tipo === "numero") {
    campo.type = "text";
    campo.inputMode = "numeric";
    campo.maxLength = 3;
  }
  var enviar = criar("button", "conversa__enviar", "→");
  enviar.type = "submit";
  enviar.setAttribute("aria-label", "Enviar");
  formulario.append(campo, enviar);
  areaRespostas.append(formulario);

  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault(); // não troca de página
    var valor = campo.value.trim();
    if (passo.tipo === "numero") {
      // só números, de 0 a 120
      if (!/^\d{1,3}$/.test(valor) || Number(valor) > 120) {
        mostrarRecado("Escreva a idade só com números, de 0 a 120.");
        return;
      }
      valor = String(Number(valor)); // "08" vira "8"
      responder(id, valor, valor + (valor === "1" ? " ano" : " anos"), passo);
      return;
    }
    if (valor === "") {
      mostrarRecado("Escreva o nome ou toque em Pular.");
      return;
    }
    responder(id, valor, valor, passo);
  });

  if (passo.tipo === "texto") {
    botaoDeResposta("Pular", "resposta--leve").addEventListener("click", function () {
      responder(id, "", "Prefiro não dizer o nome", passo);
    });
  }
}

// queixas: tocar em uma ou mais e depois em "Pronto"
function escolherVarias(id) {
  var caixa = criar("div", "chips");
  var escolhidas = [];
  queixasComuns().concat("Outra coisa").forEach(function (queixa) {
    var chip = criar("button", "chip", queixa);
    chip.type = "button";
    chip.setAttribute("aria-pressed", "false");
    chip.addEventListener("click", function () {
      var marcado = chip.getAttribute("aria-pressed") === "true";
      chip.setAttribute("aria-pressed", marcado ? "false" : "true");
      if (queixa === "Outra coisa") {
        outra.hidden = marcado; // aparece o campo para escrever
        if (!marcado) outra.focus();
        return;
      }
      if (marcado) escolhidas.splice(escolhidas.indexOf(queixa), 1);
      else escolhidas.push(queixa);
    });
    caixa.append(chip);
  });
  var outra = criar("input", "conversa__outra");
  outra.placeholder = "Escreva o que sente";
  outra.hidden = true;
  areaRespostas.append(caixa, outra);

  botaoDeResposta("Pronto").addEventListener("click", function () {
    var escrita = outra.hidden ? "" : outra.value.trim();
    if (escolhidas.length === 0 && escrita === "") {
      mostrarRecado("Toque em pelo menos uma opção.");
      return;
    }
    // a ordem da ficha, e não a ordem dos toques
    var lista = queixasComuns().filter(function (q) { return escolhidas.indexOf(q) !== -1; });
    var texto = emLista(lista.concat(escrita ? [escrita] : [])); // emLista: resumo.js
    responder(id, { lista: lista, outra: escrita }, texto, PASSOS[id]);
  });
}

// ---------- 7. o fim ----------

// aparece no fim de toda conversa, qualquer que seja o resultado
var AVISO_SAUDE = "Esta é uma orientação e não substitui um profissional de saúde.";

function balaoDoFim(fim) {
  var balao = criar("div", "balao conversa__fim");
  if (FINAIS_MENTE[fim]) {
    balao.append(criar("p", "", FINAIS_MENTE[fim].fala));
    balao.append(criar("p", "balao__nota", AVISO_SAUDE));
    return balao;
  }
  var lugar = lugarFinal;
  balao.classList.add("conversa__fim--" + lugar.nivel); // a cor do lugar (CSS)
  var unidade = lugar.unidade ? lugar.unidade.split(" · ")[0] : "";
  var fala;
  if (lugar.nivel === "emergencia") {
    fala = "Esses sinais precisam de atendimento agora. Ligue 192 ou vá ao pronto-socorro" + (unidade ? " (" + unidade + ")" : "") + ".";
  } else if (lugar.nivel === "casa") {
    fala = "Pelo que você me contou, dá para cuidar em casa por enquanto. Se piorar, procure a UBS.";
  } else {
    fala = "Pelo que você me contou: " + lugar.titulo + ". Indico a " + unidade + ".";
  }
  balao.append(criar("p", "", fala));
  balao.append(criar("p", "balao__nota", lugar.motivo + " Já preenchi a sua ficha com o que você contou."));
  balao.append(criar("p", "balao__nota", AVISO_SAUDE));
  return balao;
}

function mostrarBotoesDoFim(fim) {
  var caixa = criar("div", "conversa__fim-botoes");
  areaRespostas.append(caixa);
  if (FINAIS_MENTE[fim]) {
    FINAIS_MENTE[fim].ligar.forEach(function (item) {
      var link = criar("a", "botao botao--largo" + (item[2] ? " botao--perigo" : " botao--claro"), item[1]);
      link.href = "tel:" + item[0];
      caixa.append(link);
    });
  } else {
    if (lugarFinal.nivel === "emergencia") {
      var ligar = criar("a", "botao botao--perigo botao--largo", "Ligar para o SAMU (192)");
      ligar.href = "tel:192";
      caixa.append(ligar);
    }
    irPara(caixa, "Ver meu resumo com QR Code", "#resumo", "botao botao--largo");
    irPara(caixa, "Completar minha ficha", "#ficha", "botao botao--claro botao--largo", function () {
      fichaDaAnnie = false; // a pessoa vai continuar esta ficha: não limpa
    });
  }
  irPara(caixa, "Começar de novo", null, "resultado__denovo");
}

function irPara(caixa, texto, destino, classe, antes) {
  var botao = criar("button", classe, texto);
  botao.type = "button";
  botao.addEventListener("click", function () {
    if (antes) antes();
    if (destino) location.hash = destino;
    else comecarConversa();
  });
  caixa.append(botao);
}

// ---------- 8. começar, voltar ----------

function comecarConversa() {
  // conversa nova não mexe na ficha da conversa anterior nem na que está sendo editada
  if (fichaDaAnnie || idAtendimento) limparFicha();
  respostas = [];
  lugarFinal = null;
  desenhar(true);
}

// a seta do topo: desfaz a última resposta (sem respostas, volta ao início)
telaConversa.querySelector(".voltar-redondo").addEventListener("click", function (evento) {
  if (respostas.length === 0) return; // segue o link para o início
  evento.preventDefault();
  respostas.pop();
  desenhar(false);
});

// abrir a conversa (inclusive "Começar de novo" de outra tela) recomeça
function aoAbrirConversa() {
  if (location.hash === "#conversa") comecarConversa();
}
window.addEventListener("hashchange", aoAbrirConversa);
aoAbrirConversa();
