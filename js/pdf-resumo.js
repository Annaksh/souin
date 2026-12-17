// Peças usadas pelo app (resumo.js) e pela página do QR (pdf.html):
// o QR Code, o "pacote" com os dados que vai dentro do link e o desenho do PDF.
// Assim, o PDF sai igualzinho nos dois lugares.

// ---------- 1. o QR Code ----------

qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"]; // aceita acentos

function criarQR(texto) {
  var qr = qrcode(0, "M"); // 0 = o tamanho se ajusta ao texto
  qr.addData(texto);
  qr.make();
  return qr;
}

// ---------- 2. o pacote: os dados dentro do link ----------
// Os dados viram um texto curto que vai depois do "#" do link.
// A parte depois do "#" NUNCA é enviada ao servidor: fica só no celular
// de quem abriu. Por isso nada fica guardado em servidor nenhum.

// Texto -> bytes comprimidos -> letras que podem ir num link.
async function empacotar(dados) {
  var texto = JSON.stringify(dados);
  var bytes;
  var tipo;
  if (window.CompressionStream) {
    var fluxo = new Blob([texto]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    bytes = new Uint8Array(await new Response(fluxo).arrayBuffer());
    tipo = "z"; // z = comprimido
  } else {
    bytes = new TextEncoder().encode(texto);
    tipo = "t"; // t = texto sem comprimir (navegador antigo)
  }
  var binario = "";
  bytes.forEach(function (byte) {
    binario += String.fromCharCode(byte);
  });
  // base64 "de link": troca + e / (que confundem links) e tira o = do fim
  return tipo + btoa(binario).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// O caminho de volta: letras do link -> bytes -> texto -> dados.
async function desempacotar(pacote) {
  var tipo = pacote.charAt(0);
  var binario = atob(pacote.slice(1).replace(/-/g, "+").replace(/_/g, "/"));
  var bytes = Uint8Array.from(binario, function (letra) {
    return letra.charCodeAt(0);
  });
  var texto;
  if (tipo === "z") {
    var fluxo = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    texto = await new Response(fluxo).text();
  } else {
    texto = new TextDecoder().decode(bytes);
  }
  return JSON.parse(texto);
}

// O link completo da página que mostra o PDF (no mesmo site do app).
function linkDoPDF(pacote) {
  return new URL("pdf.html#" + pacote, location.href).href;
}

// ---------- 3. o desenho do PDF ----------

var VERDE = [49, 76, 59];
var SEM_ALERTA = "Nenhum marcado";

// Tem sinal de alerta neste item? (aí ele aparece em vermelho)
function eAlerta(item) {
  return item[0] === "Sinais de alerta" && item[1] !== SEM_ALERTA;
}

var CORES_PDF = { casa: [76, 107, 85], ubs: [58, 102, 144], upa: [148, 101, 18], emergencia: [179, 38, 30] };

// A fonte do PDF não tem alguns símbolos: troca o sinal de menos e tira o resto.
function paraPDF(texto) {
  return texto.replace(/−/g, "-").replace(/[^\x00-\xFF]/g, "");
}

// Desenha o QR quadradinho por quadradinho (fica nítido em qualquer tamanho).
function desenharQR(doc, qr, x, y, tamanho) {
  var quantos = qr.getModuleCount();
  var lado = tamanho / quantos;
  doc.setFillColor(0, 0, 0);
  for (var linha = 0; linha < quantos; linha++) {
    for (var coluna = 0; coluna < quantos; coluna++) {
      if (qr.isDark(linha, coluna)) {
        doc.rect(x + coluna * lado, y + linha * lado, lado + 0.05, lado + 0.05, "F");
      }
    }
  }
}

// Escreve um título pequeno e um texto embaixo; devolve onde o cursor parou.
function escreverBloco(doc, titulo, texto, x, y, largura) {
  // mede as linhas JÁ com a letra do texto (senão elas passam da margem)
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11.5);
  var linhas = doc.splitTextToSize(paraPDF(texto), largura);
  if (y + 6 + linhas.length * 5.5 > 275) {
    doc.addPage();
    y = 22;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(VERDE[0], VERDE[1], VERDE[2]);
  doc.text(titulo, x, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11.5);
  doc.setTextColor(30, 30, 30);
  doc.text(linhas, x, y + 6, { lineHeightFactor: 1.4 });
  return y + 6 + linhas.length * 5.7 + 6;
}

// O "Resumo da Annie" no PDF: rótulo à esquerda, resposta à direita (como no site).
function escreverItens(doc, itens, x, y, largura) {
  var colunaRotulo = 48; // largura da coluna dos rótulos, em mm
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(VERDE[0], VERDE[1], VERDE[2]);
  doc.text("RESUMO DA ANNIE", x, y);
  y = y + 7;
  itens.forEach(function (item) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    var linhas = doc.splitTextToSize(paraPDF(item[1]), largura - colunaRotulo);
    if (y + linhas.length * 5.2 > 275) {
      doc.addPage();
      y = 22;
    }
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 100, 100);
    doc.text(paraPDF(item[0]), x, y);
    doc.setFont("helvetica", "bold");
    if (eAlerta(item)) doc.setTextColor(CORES_PDF.emergencia[0], CORES_PDF.emergencia[1], CORES_PDF.emergencia[2]);
    else doc.setTextColor(30, 30, 30);
    doc.text(linhas, x + colunaRotulo, y, { lineHeightFactor: 1.35 });
    y = y + linhas.length * 5.2 + 2.6;
  });
  return y + 5;
}

function criarPDF(dados, qr) {
  var doc = new jspdf.jsPDF({ unit: "mm", format: "a4" }); // folha A4, medidas em milímetros
  var x = 18;
  var largura = 174;
  var cor = CORES_PDF[dados.lugar.nivel] || VERDE;

  // cabeçalho
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(VERDE[0], VERDE[1], VERDE[2]);
  doc.text("Souin", x, 22);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(90, 90, 90);
  doc.text(paraPDF("Resumo para a unidade de saúde"), x, 29);
  doc.text(dados.data, x + largura, 22, { align: "right" });

  // QR Code à direita e, ao lado, a caixa colorida do lugar
  var tamanho = 60; // QR de 6 cm: no papel, maior é mais fácil de ler
  var topo = 38;
  desenharQR(doc, qr, x + largura - tamanho, topo, tamanho);
  doc.setFontSize(8);
  doc.text(paraPDF("Aponte a câmera para abrir este PDF"), x + largura - tamanho / 2, topo + tamanho + 5, { align: "center" });

  var larguraCaixa = largura - tamanho - 8;
  doc.setFillColor(cor[0], cor[1], cor[2]);
  doc.roundedRect(x, topo, larguraCaixa, tamanho, 4, 4, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("MELHOR LUGAR PARA IR AGORA", x + 6, topo + 9);
  doc.setFontSize(18);
  var tituloLugar = doc.splitTextToSize(paraPDF(dados.lugar.titulo), larguraCaixa - 12);
  doc.text(tituloLugar, x + 6, topo + 19);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  var linhasUnidade = doc.splitTextToSize(paraPDF(dados.lugar.unidade), larguraCaixa - 12);
  var yUnidade = topo + 19 + tituloLugar.length * 8;
  doc.text(linhasUnidade, x + 6, yUnidade);
  if (dados.lugar.motivo) {
    // o porquê do lugar, em negrito, embaixo da unidade
    doc.setFont("helvetica", "bold");
    doc.text(doc.splitTextToSize(paraPDF(dados.lugar.motivo), larguraCaixa - 12), x + 6, yUnidade + linhasUnidade.length * 5 + 3);
  }

  // o resumo da Annie e a anamnese
  var y = topo + tamanho + 16;
  if (dados.itens) y = escreverItens(doc, dados.itens, x, y, largura);
  if (dados.anamnese) y = escreverBloco(doc, "ANAMNESE (feita a partir do que a pessoa marcou)", dados.anamnese, x, y, largura);

  // rodapé
  if (y > 265) {
    doc.addPage();
    y = 22;
  }
  doc.setDrawColor(200, 200, 200);
  doc.line(x, y, x + largura, y);
  doc.setFontSize(8);
  doc.setTextColor(110, 110, 110);
  doc.text(
    doc.splitTextToSize(
      paraPDF("Gerado no app Souin em " + dados.data + ", no celular da pessoa. Este resumo não é diagnóstico: quem avalia é sempre o profissional de saúde."),
      largura
    ),
    x,
    y + 5
  );
  return doc;
}

// ---------- 4. o "Resumo da Annie" na tela ----------
// Cria um <dt> (rótulo) e um <dd> (resposta) para cada item.
function mostrarItens(lista, itens) {
  lista.textContent = ""; // limpa a lista de antes
  (itens || []).forEach(function (item) {
    var rotulo = document.createElement("dt");
    var resposta = document.createElement("dd");
    rotulo.textContent = item[0];
    resposta.textContent = item[1];
    if (eAlerta(item)) resposta.className = "alerta";
    lista.append(rotulo, resposta);
  });
}
