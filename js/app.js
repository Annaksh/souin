/* Monta as telas: começo, perguntas e resultado. O roteiro fica em perguntas.js. */

const tela = document.querySelector("#tela");

let caminho = []; // perguntas já respondidas, para o botão "Voltar"
let cuidado = false; // bebê, gestante ou idoso: o caso leve sobe um degrau

// cria um elemento com classe e texto
function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto) el.textContent = texto;
  return el;
}

function desenho(nome) {
  const caixa = criar("div", "desenho");
  caixa.innerHTML = DESENHOS[nome]; // os desenhos são nossos, não vêm do usuário
  return caixa;
}

function botao(texto, classe, aoClicar) {
  const b = criar("button", classe, texto);
  b.type = "button";
  b.addEventListener("click", aoClicar);
  return b;
}

// troca o conteúdo e leva o foco ao título, para quem usa leitor de tela
function trocarTela(...partes) {
  partes.forEach((parte, i) => parte.style.setProperty("--i", i)); // ordem de entrada
  tela.replaceChildren(...partes);
  tela.querySelector("h1")?.focus();
  scrollTo({ top: 0 });
}

/* ---------- começo ---------- */

function mostrarInicio() {
  caminho = [];
  cuidado = false;
  const selo = criar("p", "selo", "Orientação gratuita e anônima");
  const titulo = criar("h1", "titulo-grande", "Pra onde eu vou?");
  titulo.tabIndex = -1;
  trocarTela(
    desenho("inicio"),
    selo,
    titulo,
    criar("p", "chamada", "Responda algumas perguntas e descubra se o melhor lugar é em casa, na UBS, na UPA ou na emergência."),
    criar("p", "chamada", "Assim você é atendido mais rápido, e o posto fica livre para quem precisa dele."),
    botao("Começar", "botao-fofo principal", () => mostrarPergunta("inicio")),
    secaoComoFunciona(),
    secaoLugares()
  );
}

// cria uma seção com etiqueta ("// passos") e título
function secao(etiqueta, titulo) {
  const bloco = criar("section", "secao");
  bloco.append(criar("p", "etiqueta", `// ${etiqueta}`), criar("h2", "titulo-secao", titulo));
  return bloco;
}

function secaoComoFunciona() {
  const bloco = secao("passos", "Como funciona");
  const lista = criar("ol", "passo-a-passo");
  COMO_FUNCIONA.forEach((p, i) => {
    const item = criar("li");
    item.append(
      criar("span", "numero", String(i + 1).padStart(2, "0")),
      criar("strong", "", p.titulo),
      criar("span", "", p.texto)
    );
    lista.append(item);
  });
  bloco.append(lista);
  return bloco;
}

function secaoLugares() {
  const bloco = secao("rede do SUS", "Onde ser atendido");
  const grade = criar("ul", "lugares");
  LUGARES.forEach((l) => {
    const item = criar("li", `lugar ${l.nivel}`);
    item.append(criar("strong", "", l.nome), criar("span", "", l.texto));
    grade.append(item);
  });
  bloco.append(grade);
  return bloco;
}

/* ---------- perguntas ---------- */

function passos() {
  // bolinhas de progresso: uma para cada pergunta já respondida, mais a atual
  const linha = criar("div", "passos");
  linha.setAttribute("aria-hidden", "true");
  caminho.forEach(() => linha.append(criar("span", "feito")));
  linha.append(criar("span", "agora"));
  return linha;
}

function mostrarPergunta(id) {
  const p = PERGUNTAS[id];
  const titulo = criar("h1", "titulo", p.titulo);
  titulo.tabIndex = -1;
  const partes = [passos(), titulo];

  if (p.apoio) partes.push(criar("p", "apoio", p.apoio));
  if (p.lista) {
    const lista = criar("ul", "sinais");
    p.lista.forEach((item) => lista.append(criar("li", "", item)));
    partes.push(lista);
  }

  const opcoes = criar("div", "opcoes");
  p.opcoes.forEach((op) => {
    opcoes.append(
      botao(op.texto, `botao-fofo${op.forte ? " forte" : ""}`, () => {
        if (op.cuidado) cuidado = true;
        caminho.push(id);
        seguir(op.vai);
      })
    );
  });
  partes.push(opcoes);

  if (caminho.length) partes.push(botao("Voltar", "botao-texto", voltar));
  trocarTela(...partes);
}

// "vai" pode ser outra pergunta ou um resultado
function seguir(destino) {
  if (PERGUNTAS[destino]) mostrarPergunta(destino);
  else mostrarResultado(cuidado && SOBE_UM[destino] ? SOBE_UM[destino] : destino);
}

function voltar() {
  const anterior = caminho.pop();
  if (anterior === "quem") cuidado = false; // a escolha de "para quem" é refeita
  mostrarPergunta(anterior);
}

/* ---------- resultado ---------- */

function mostrarResultado(id) {
  const r = RESULTADOS[id];
  const cartao = criar("article", `resultado ${r.nivel}`);
  const titulo = criar("h1", "titulo", r.destino);
  titulo.tabIndex = -1;
  const ehMente = id.startsWith("mente");

  cartao.append(
    desenho(ehMente ? "mente" : r.nivel),
    titulo,
    criar("p", "resumo", r.resumo)
  );

  const fazer = criar("ul", "fazer");
  r.fazer.forEach((t) => fazer.append(criar("li", "", t)));
  cartao.append(criar("h2", "subtitulo", "O que fazer"), fazer);

  if (r.piorar) cartao.append(criar("p", "piorar", r.piorar));

  [r.ligar, r.ligar2].filter(Boolean).forEach((l) => {
    const link = criar("a", "botao-fofo forte", l.texto);
    link.href = `tel:${l.numero}`;
    cartao.append(link);
  });

  const partes = [cartao];
  if (r.respirar) partes.push(respiracao());
  partes.push(botao("Começar de novo", "botao-fofo centro", mostrarInicio));
  if (caminho.length) partes.push(botao("Voltar", "botao-texto", voltar));
  trocarTela(...partes);
}

/* ---------- respiração guiada ---------- */

function respiracao() {
  const bloco = criar("section", "respirar");
  bloco.append(criar("h2", "subtitulo", "Vamos respirar juntos?"));
  const bola = criar("div", "bola");
  const guia = criar("p", "guia", "Toque em começar");
  guia.setAttribute("aria-live", "polite");
  bola.append(guia);

  const fases = [
    ["Puxe o ar devagar", "enche"],
    ["Segure um pouquinho", "cheia"],
    ["Solte o ar devagar", "esvazia"],
  ];
  let vez = 0;
  let relogio = null;

  const passo = () => {
    const [texto, classe] = fases[vez % fases.length];
    guia.textContent = texto;
    bola.className = `bola ${classe}`;
    vez += 1;
  };

  const iniciar = botao("Começar", "botao-fofo", () => {
    if (relogio) {
      clearInterval(relogio);
      relogio = null;
      vez = 0;
      bola.className = "bola";
      guia.textContent = "Toque em começar";
      iniciar.textContent = "Começar";
      return;
    }
    passo();
    relogio = setInterval(passo, 4000); // 4 segundos em cada fase
    iniciar.textContent = "Parar";
  });

  bloco.append(bola, iniciar);
  return bloco;
}

/* ---------- começo do app ---------- */

// abrir com #resultado-upa (por exemplo) mostra direto aquele resultado
const pedido = location.hash.replace("#resultado-", "");
if (location.hash.startsWith("#resultado-") && RESULTADOS[pedido]) mostrarResultado(pedido);
else mostrarInicio();
