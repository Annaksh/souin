// Página do QR Code: lê os dados que vieram depois do "#" do link,
// mostra o resumo na tela e monta o PDF aqui mesmo (com o pdf-resumo.js).

function mostrarErro() {
  document.querySelector(".folha__carregando").hidden = true;
  document.querySelector(".folha__erro").hidden = false;
}

async function abrirResumo() {
  var pacote = location.hash.slice(1); // tudo depois do "#"
  if (!pacote) return mostrarErro();

  var dados;
  try {
    dados = await desempacotar(pacote);
  } catch (erro) {
    return mostrarErro(); // link cortado ou estragado
  }

  // textContent: o texto entra como texto, nunca como código
  document.querySelector(".folha__data").textContent = "Feito em " + dados.data;
  document.querySelector(".folha__lugar").classList.add("folha__lugar--" + dados.lugar.nivel);
  document.querySelector(".folha__titulo").textContent = dados.lugar.titulo;
  document.querySelector(".folha__unidade").textContent = dados.lugar.unidade;
  document.querySelector(".folha__anamnese").textContent =
    dados.anamnese || "A pessoa não preencheu a ficha.";
  if (dados.contato) {
    document.querySelector(".folha__contato").textContent = dados.contato;
    document.querySelector(".folha__bloco--contato").hidden = false;
  }

  // o PDF leva o mesmo QR (este link), para abrir de novo se for impresso
  var pdf = criarPDF(dados, criarQR(location.href));
  var endereco = URL.createObjectURL(pdf.output("blob")); // o PDF vira um "endereço" só deste aparelho
  document.querySelector('[data-pdf="abrir"]').href = endereco;
  document.querySelector('[data-pdf="baixar"]').href = endereco;
  document.querySelector(".folha__previa").src = endereco;

  document.querySelector(".folha__carregando").hidden = true;
  document.querySelector(".folha__conteudo").hidden = false;
}

abrirResumo();
