# Especificação: app de triagem com a assistente Annie

Data: 16/12/2026 · Entrega do hackathon: 21/12/2026, 23h59

## 1. Por que existe

As UPAs e os prontos-socorros ficam lotados com casos que a UBS resolveria, enquanto quem tem um caso grave precisa de atendimento rápido. O app ajuda a pessoa a descobrir **onde ser atendida** (em casa, UBS, UPA ou emergência) antes de sair de casa.

Quem mais usa são **pessoas de baixa renda**, muitas vezes com celular simples, pouco pacote de dados e internet fraca, e também idosos e pessoas com dificuldade de leitura. Por isso o app precisa ser:

- **acolhedor:** uma conversa com a Annie, e não um formulário;
- **fácil:** frases curtas, na linguagem do povo, sem termo médico;
- **bonito:** com a paleta e o estilo escolhidos;
- **fácil de acessar:** basta um link, sem cadastro, sem baixar nada da loja e leve para abrir.

O site será **avaliado** no hackathon. Quem avalia provavelmente abre o link no computador, e por isso existe uma página de apresentação para o computador.

## 2. Objetivos

1. No celular: animação de abertura → app com a Annie → triagem em conversa → resultado → resumo em PDF e QR Code para mostrar na unidade.
2. No computador: página que explica o projeto, com fotos do app, QR Code para abrir no celular e botão "Abrir o app".
3. Triagem com voz: a Annie lê as falas em voz alta, e a pessoa pode responder falando onde o navegador permitir.
4. Ficha de saúde opcional, salva só no celular, que entra no resumo.
5. Mapa de um bairro fictício com unidades fictícias.

## 3. Fora do escopo (não fazer)

- Gestante como público. A opção "Gestante" e o sinal de alerta "Gestante com sangramento ou perda de líquido" saem do roteiro.
- Login com senha, servidor, banco de dados ou qualquer envio de dados para fora do celular.
- Dados reais: unidades, endereços, telefones de unidades e nomes de pessoas são todos **fictícios**. Os únicos números reais são os serviços públicos nacionais (192 SAMU e 136 Disque Saúde).
- Mapa real (Google Maps, OpenStreetMap) ou localização do aparelho (GPS).
- Inteligência artificial gerando respostas. A Annie segue um **roteiro fixo**.

## 4. O que faria o projeto fracassar, mesmo funcionando

- Parecer um formulário frio ou usar palavras difíceis ("dispneia", "hipertermia", "AVC").
- Ficar pesado: vídeo, imagens grandes ou bibliotecas grandes. O app tem que abrir bem num Android simples com 3G.
- Assustar quem está passando mal. Nos casos graves, a Annie fica séria, mas calma e direta.
- Esconder a emergência: o atalho para ligar 192 tem que estar sempre a um toque.
- Algum dado da pessoa sair do celular.
- Algum texto em inglês na interface.

## 5. Restrições

- **Hospedagem:** HostGator, arquivos estáticos. Só HTML, CSS e JavaScript puros, **sem framework, sem npm e sem etapa de build**. Tem que funcionar abrindo os arquivos direto.
- **Prazo:** 21/12/2026. Plano por dia, a ajustar: 17/12 base e Annie, 18/12 conversa e voz, 19/12 resumo, PDF, QR Code, ficha e mapa, 20/12 página do computador, publicação e PWA, 21/12 revisão e envio.
- **Aviso fixo** em todas as telas do app: "Este app orienta, mas não substitui um profissional de saúde."
- **Acessibilidade:** contraste mínimo AA, botões com no mínimo 48px de altura, navegação por teclado, leitor de tela anunciando cada fala nova da Annie e respeito ao "reduzir movimento" (sem animações).
- **Idioma:** português do Brasil em tudo, inclusive na voz (`pt-BR`).
- **Git:** os commits ficam só no meu nome.
- **Diário:** a autora escreve o próprio diário em PDF. O `DIARIO.md` antigo fica como está.

## 6. Abordagens consideradas (e escolhidas)

| Decisão | Opções | Escolhida | Por quê |
|---|---|---|---|
| Celular × computador | (A) duas páginas: `index.html` de apresentação e `app.html` com o app · (B) uma página que muda com o tamanho da tela | **A** | Cada página fica simples de entender e de manter. A B viraria um arquivo gigante misturando duas coisas. |
| PDF | (A) o celular gera, pelo "Salvar como PDF" da impressão · (B) biblioteca jsPDF | **A** | Não precisa de biblioteca, então o app fica leve. O custo é um toque a mais na tela de impressão. |
| Mapa | (A) bairro fictício desenhado em SVG · (B) mapa real (OpenStreetMap) | **A** | Leve, funciona sem internet e deixa claro que é fictício. Unidades inventadas numa cidade real poderiam enganar alguém. |

O QR Code usa uma biblioteca pequena (cerca de 20 KB), salva junto com os arquivos do projeto, sem depender de CDN.

## 7. Identidade visual

- **Nome do app:** **Souin** ("saúde em dia"), escolhido pela autora. **Annie** é a assistente dentro do app. O nome fica numa constante só no código, para trocar num lugar só.

- **Paleta Holst:** `#314C3B` (verde-escuro), `#4C6B55`, `#6D8C73`, `#92AA97`, `#BDC9B8`, `#E2DED2` (bege) e `#F7F3EA` (creme).
- **Fundo:** creme `#F7F3EA`. A autora não gosta de telas muito brancas: evitar branco puro em áreas grandes. Os cartões podem ser um creme mais claro, com sombra suave.
- **Fonte:** DM Sans, nas duas páginas.
- **Referências** (na pasta da área de trabalho "Hackathon Saúde/Referências"):
  - Loop: mascote que aparece em várias telas, abertura com o rosto dele, tela "como posso te chamar?" e menu escuro flutuante embaixo, com um botão central.
  - App de saúde turquesa: saudação "Boa tarde, Fulana!" no topo e cartões com sombra suave, alguns deslizando para o lado.
  - App verde de sessões: topo verde com curva, etiquetas em pílula e DM Sans.
- **Cores dos níveis:** precisam se distinguir da paleta, mas em tons sóbrios: casa = verde da paleta, UBS = azul, UPA = âmbar, emergência = vermelho. A cor nunca é a única pista: o nível também vai escrito.
- O esboço aprovado está em "Hackathon Saúde/Esboços/esboco-1-app-celular.png". Nos próximos, o nome de exemplo é fictício, e não o nome real da autora.

## 8. A Annie

- **Quem é:** uma assistente "gente como a gente". Inspirada na fisionomia da Annie de *Attack on Titan*, mas personagem própria, sem copiar a original.
- **Aparência:** cabelo loiro solto na altura do ombro, franja reta, olho azul e moletom com cordinhas, na cor da paleta (`#6D8C73`, com a gola em `#4C6B55`). Ilustração SVG simples, feita no próprio código, sem imagem pesada.
- **Expressões:**
  - **alegre:** abertura, início e casos leves;
  - **atenta:** sinais de alerta e emergência (séria, sem assustar);
  - **calma:** parte emocional e respiração, com olhos fechados e respirando.
- **Movimento:** pisca sozinha. A expressão muda conforme o momento da conversa.
- **Jeito de falar:** frases curtas, na linguagem popular e sem termo médico. Exemplos: "Está com dor no peito ou um aperto forte?", "Está com o rosto torto ou a fala enrolada?".

## 9. Página do computador (`index.html`)

Se a tela for de celular (largura até 768px), redireciona na hora para `app.html`. No computador, a página mostra, de cima para baixo:

1. **Topo:** logo e o botão "Abrir o app".
2. **Destaque:** título dizendo o que é o projeto, uma frase curta, os botões "Abrir o app" e o QR Code "Abra no seu celular" (que aponta para `app.html`), e ao lado uma imagem do app num celular.
3. **Como funciona:** três passos, com fotos das telas.
4. **Conheça a Annie:** a personagem, as expressões, a voz e a linguagem simples.
5. **Resumo para a unidade:** o PDF e o QR Code, e por que isso ajuda a recepção.
6. **Mapa das unidades:** com a observação de que os dados são fictícios.
7. **Rodapé:** o aviso de que não substitui profissional de saúde e de que os dados são fictícios.

"Abrir o app" abre `app.html` dentro de uma moldura de celular, na própria página, com um botão para fechar. As fotos são capturas do app de verdade, tiradas quando ele estiver pronto e com nomes fictícios.

## 10. App (`app.html`)

### 10.1 Fluxo

```
abrir → [animação da logo, só se a tela for de celular] → tem nome salvo?
          não → "Como posso te chamar?" → início
          sim → início
início → conversar com a Annie → perguntas → resultado → resumo (PDF + QR Code)
menu de baixo: Início · Mapa · [Annie: conversar] · Ficha
```

- Um atalho **"Emergência? Ligue 192"** fica visível em todas as telas do app.

### 10.2 Animação da logo (só no celular)

- Tela cheia, fundo bege: a logo **SU.** cai, balança e o nome "Souin." aparece embaixo. Depois some sozinha (cerca de 3s) e o app abre. Sem som (decisão da autora).
- Não existe mais a tela de boas-vindas ("Oi! Eu sou a Annie" + "Vamos começar"): foi retirada em 16/12. Depois da animação vem direto o nome (primeira vez) ou o início.
- Aparece toda vez que o app é aberto, mas não ao navegar dentro dele nem quando o app é aberto já numa tela (os celulares do carrossel da página do computador). Com "reduzir movimento", não aparece.
- Na página do computador, a mesma queda acontece só com a logo pequena do topo.

### 10.3 Nome

- Na primeira vez, a Annie pergunta "Como posso te chamar?". A resposta é opcional: dá para pular.
- O nome fica salvo só no celular (`localStorage`) e pode ser trocado ou apagado na Ficha.

### 10.4 Início

- Saudação pelo horário: "Bom dia", "Boa tarde" ou "Boa noite", com o nome.
- Cartão principal: "Como você está se sentindo hoje?" e o botão "Conversar com a Annie".
- "Onde ser atendido": os quatro lugares, cada um com a sua cor e uma frase.
- "Perto de você": a unidade fictícia mais próxima, levando ao mapa.

### 10.5 Conversa (triagem)

- **Roteiro:** reaproveitar o de `js/perguntas.js` (um "livro-jogo": cada resposta leva a outra pergunta ou a um resultado), reescrito na fala da Annie. Mudanças:
  - "Para quem é o atendimento?" fica com criança, adulto e idoso.
  - Para criança e idoso continua valendo a regra do "cuidado": um caso leve sobe para UBS.
  - Sai tudo o que é de gestante.
- **Formato:** balões, como num chat. A Annie fala à esquerda, a pessoa responde à direita. As opções de resposta aparecem como botões em pílula, grandes.
- **Progresso:** "pergunta 2 de 5", ou equivalente.
- **Voltar:** dá para desfazer a última resposta.
- **Voz:**
  - 🔊 em cada fala da Annie lê o texto em voz alta (`speechSynthesis`, `pt-BR`). Um botão no topo liga e desliga a leitura automática de todas as falas.
  - 🎤 "Toque e fale": usa o reconhecimento de voz do navegador, quando existir, e compara o que a pessoa disse com as opções da pergunta, por palavras-chave. Se não reconhecer, a Annie diz "Não entendi, pode tocar numa das opções?". Se o navegador não tiver reconhecimento de voz, o 🎤 não aparece, e os botões continuam funcionando sempre.

### 10.6 Resultado

- A Annie diz o lugar (em casa, UBS, UPA ou emergência), com a expressão certa, e explica em frases simples o que fazer e quando procurar ajuda de novo.
- **Emergência:** botão grande "Ligar para o 192".
- **UBS ou UPA:** botão "Ver no mapa", que abre o mapa já filtrado pelo tipo.
- **Parte emocional:** exercício de respiração com a Annie calma, e o CVV 188.
- Botão **"Gerar resumo para a unidade"**.

### 10.7 Resumo, PDF e QR Code

- Uma folha com: data e hora; para quem é (criança, adulto ou idoso); as respostas dadas, com as palavras da pessoa; o resultado; e, se existir, a ficha (nome, tipo sanguíneo, alergias, remédios em uso, doenças e contato de emergência).
- **QR Code** com o mesmo resumo, como texto simples, para o profissional ler com a câmera sem internet.
- **"Gerar PDF"** abre a impressão do celular (`window.print()`), com um estilo de impressão que mostra só a folha.
- Aviso na folha: "Resumo feito pela própria pessoa. Não é diagnóstico."

### 10.8 Ficha de saúde (opcional)

- Campos: nome, tipo sanguíneo (lista, com a opção "não sei"), alergia a remédio, remédios que toma, doenças (diabetes, pressão alta e outras) e contato de emergência.
- Salva só no celular (`localStorage`), com os botões "Salvar" e "Apagar tudo".
- O texto deixa claro: "Fica só no seu celular. Ninguém mais vê."
- O app funciona normalmente sem a ficha.

### 10.9 Mapa (fictício)

- Bairro inventado, desenhado em SVG: ruas, praça, "Você está aqui" e alfinetes coloridos por tipo.
- De 5 a 7 unidades fictícias (UBS, UPA e pronto-socorro), com nome, distância, horário, "movimento agora" (tranquilo, moderado ou cheio) e telefone fictício. Para não ligar para ninguém de verdade, esse telefone não liga: mostra "número fictício".
- Lista abaixo do mapa, da mais perto para a mais longe, com filtro por tipo.
- Selo visível: "Mapa e unidades fictícios".

## 11. Arquivos

```
index.html            página do computador
app.html              o app
css/base.css          paleta, fontes, botões e peças comuns às duas páginas
css/app/              estilo do app, um arquivo por tela
                      (geral, nome, inicio, ficha, conversa, resultado,
                      mapa, resumo, menu, historico, toque)
css/site/             estilo da página do computador, um arquivo por parte
                      (geral, topo, destaque, secoes, rodape)
js/roteiro.js         perguntas, resultados e textos da Annie
js/annie.js           desenho da Annie e as expressões
js/app.js             telas, conversa e navegação
js/voz.js             ler em voz alta e ouvir
js/resumo.js          folha do resumo, impressão e QR Code
js/ficha.js           ficha salva no celular
js/mapa.js            dados e desenho do mapa fictício
js/vendor/qrcode.js   biblioteca do QR Code (local)
img/                  ícone e capturas para a página do computador
```

Os arquivos antigos (`index.html`, `css/estilo.css`, `js/app.js`, `js/desenhos.js` e `js/perguntas.js`) serão substituídos. Antes, o conteúdo útil do roteiro é levado para `js/roteiro.js`.

## 12. Material para a apresentação

Se o projeto ganhar, vai ter apresentação. A cada etapa importante, salvar um print, sem a barra da ferramenta e com nomes fictícios, em `Desktop/Hackathon Saúde/Esboços`, numerado.

## 13. Deixado para quem constrói

- A animação exata da abertura, dentro do combinado (cerca de 2s, pode pular).
- O traçado do mapa e os nomes fictícios das unidades e das ruas.
- As palavras-chave do reconhecimento de voz.
- Os tons exatos das cores dos níveis, desde que passem no contraste AA.
- Transformar em PWA (manifest e service worker, para abrir offline), se der tempo no dia 20/12.
