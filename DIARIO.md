# Diário do projeto — Hackathon Tech Girls #1 (Saúde Pública)

Prazo de entrega: **21/12/2026, 23h59**.

---

## 16/12/2026 — O começo

### A ideia
- **Tema do hackathon:** Saúde Pública. A solução precisa ser de tecnologia e atacar um problema real do Brasil.
- **Problema escolhido (por mim):** a **superlotação das UBS** (e das UPAs). Muita gente vai ao lugar errado: vai à UPA com um caso que a UBS resolve, ou vai à UBS com um caso que é emergência.
- **Solução:** um app que faz algumas perguntas simples e diz **para onde ir**: ficar em casa, ir à UBS, ir à UPA ou chamar a emergência (192).
- **Saúde mental:** eu quis juntar psicologia ao projeto. Por isso tem um caminho "Estou mal emocionalmente", que leva à UBS ou ao CAPS, ao CVV (188) e a um exercício de respiração (não utilizado).
- Primeiro pensei em juntar o tema com licitações/PNCP, mas **desisti** para focar só na superlotação.

### Regras que o projeto segue
- Só **dados fictícios**: nada de nome real, CPF ou informação de saúde de ninguém.
- O app **orienta, mas não substitui um profissional de saúde**. Esse aviso fica no rodapé de todas as telas.
- A faixa rosa com "Emergência? Ligue 192" fica **sempre** no topo.
- Precisa rodar na minha hospedagem HostGator (hospedagem não utilizada). Por isso o app é só HTML, CSS e JavaScript, sem servidor.

### Onde mudou / o que foi criado
| Arquivo | Para que serve |
|---|---|
| `index.html` | A "casca" da página: faixa do 192, a área onde as telas aparecem e o aviso. |
| `css/estilo.css` | Todo o visual: cores pastel, botões fofos, cartões. |
| `js/perguntas.js` | O **roteiro**: as perguntas, as respostas e os resultados. |
| `js/desenhos.js` | Os desenhos (casinha, UBS, UPA, ambulância, coração). |
| `js/app.js` | O "motor": monta cada tela e decide a próxima. |
| `img/icone.svg` | O ícone (coração rosa com cruz branca). |

### Decisões de visual (estilo *cozy*)
- **Cores pastel:** fundo lilás bem clarinho (`#F2EFFA`), texto cor de ameixa (`#3B2F4A`), botões lavanda, e um fundo diferente para cada resultado: verde-menta (casa), azul-céu (UBS), pêssego (UPA) e rosa (emergência).
- **Fontes:** *Fredoka* (redondinha, para títulos e botões) e *Atkinson Hyperlegible* (para o texto; foi feita para quem tem baixa visão).
- **Botões de joguinho:** borda grossa e uma "sombra" sólida embaixo (`box-shadow: 0 5px 0`). Ao apertar, o botão desce 4px e parece afundar.
- **Acessibilidade:** quando a tela muda, o foco vai para o título (o leitor de tela lê a pergunta nova). Quem pediu "menos movimento" no celular não vê animações.

### Como o roteiro funciona (perguntas.js)
Imagine um **livro-jogo**, daqueles que dizem "se escolher A, vá para a página 12". Cada pergunta tem um nome (`inicio`, `quem`, `alerta`...) e cada resposta tem um `vai:`, que diz para qual página seguir. Essa página pode ser outra pergunta ou um resultado.

```
inicio ─┬─ "sentindo algo no corpo" → quem → alerta ─┬─ Sim → EMERGÊNCIA (192)
        │                                             └─ Não → intensidade ─┬─ forte → UPA
        │                                                                   └─ leve → tempo ─┬─ hoje/ontem → CASA
        │                                                                                    └─ dias/semanas → UBS
        ├─ "mal emocionalmente" → mente_risco ─┬─ Sim → CRISE (188 e 192)
        │                                      └─ Não → mente_tempo ─┬─ semanas → UBS ou CAPS
        │                                                            └─ recente → ACOLHIMENTO
        └─ "receita, vacina, exame" → UBS (rotina)
```

**Regra do "cuidado":** se for bebê, gestante ou idoso, um caso que daria "fique em casa" **sobe um degrau** e vira "vá à UBS". Isso fica na linha `const SOBE_UM = { casa: "ubs" };`.

### O JavaScript do app.js explicado linha por linha

> Pense no `app.js` como uma **garçonete**. O `perguntas.js` é o cardápio. Ela não inventa pratos: lê o cardápio, monta a mesa (a tela) e, quando você escolhe, vai buscar o próximo prato.

#### 1. Pegar a "mesa" onde as telas aparecem
```js
const tela = document.querySelector("#tela");
```
- `const`: cria uma "caixinha com nome" cujo conteúdo **não troca** depois.
- `tela`: o nome da caixinha.
- `document`: a página inteira.
- `.querySelector("#tela")`: "procure na página o elemento com `id="tela"`". É a `<section id="tela">` do `index.html`.
- Resultado: a variável `tela` aponta para o lugar onde cada tela vai ser desenhada.

#### 2. A memória do app
```js
let caminho = [];
let cuidado = false;
```
- `let`: também cria uma caixinha, mas o conteúdo **pode mudar**.
- `caminho = []`: uma lista vazia (`[]` é lista). Cada pergunta respondida entra nela. É como as **migalhas de pão** do João e Maria: servem para o botão "Voltar" achar o caminho de volta.
- `cuidado = false`: um interruptor desligado (`false` = não, `true` = sim). Ele liga quando a pessoa é bebê, gestante ou idosa.

#### 3. A função que fabrica pedaços de tela
```js
function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto) el.textContent = texto;
  return el;
}
```
- `function criar(...)`: cria uma **receita** chamada `criar`. Ela recebe três ingredientes: `tag` (que tipo de coisa: `"p"`, `"h1"`, `"button"`), `classe` (o nome da classe do CSS) e `texto`.
- `document.createElement(tag)`: fabrica um elemento HTML novo, ainda "fora da página", como uma peça de Lego na sua mão.
- `if (classe)`: "se veio uma classe...". Se não veio nada, pula a linha.
- `el.className = classe`: coloca a classe, que é o mesmo que escrever `class="..."` no HTML.
- `el.textContent = texto`: coloca o texto dentro. É seguro: mesmo que o texto tenha `<`, ele aparece como letra, não vira código.
- `return el`: entrega a peça pronta para quem chamou.

Exemplo de uso: `criar("p", "chamada", "Olá")` faz o mesmo que escrever `<p class="chamada">Olá</p>`.

#### 4. Desenho e botão
```js
function desenho(nome) {
  const caixa = criar("div", "desenho");
  caixa.innerHTML = DESENHOS[nome];
  return caixa;
}
```
- `DESENHOS[nome]`: pega no `desenhos.js` o desenho com aquele nome. Por exemplo, `DESENHOS["ubs"]` é o desenho do postinho.
- `innerHTML`: diferente do `textContent`, ele **interpreta** o texto como HTML. Aqui pode, porque os desenhos fomos nós que escrevemos. Nunca use `innerHTML` com algo que o usuário digitou.

```js
function botao(texto, classe, aoClicar) {
  const b = criar("button", classe, texto);
  b.type = "button";
  b.addEventListener("click", aoClicar);
  return b;
}
```
- Fabrica um `<button>`.
- `addEventListener("click", aoClicar)`: "quando clicarem, execute a função `aoClicar`". É como deixar um bilhete na porta: *"se tocarem a campainha, faça isso"*.

#### 5. Trocar a tela
```js
function trocarTela(...partes) {
  tela.replaceChildren(...partes);
  tela.querySelector("h1")?.focus();
  scrollTo({ top: 0 });
}
```
- `...partes`: os "três pontinhos" querem dizer "aceite **quantas peças vierem**" e guarde todas numa lista chamada `partes`.
- `tela.replaceChildren(...partes)`: **tira tudo** que estava na mesa e coloca as peças novas, de uma vez.
- `tela.querySelector("h1")?.focus()`: acha o título e coloca o foco nele, para o leitor de tela anunciar. O `?.` quer dizer "se existir um h1; se não existir, não faça nada e não dê erro".
- `scrollTo({ top: 0 })`: rola a página para o topo.

#### 6. A tela de começo
```js
function mostrarInicio() {
  caminho = [];
  cuidado = false;
  const titulo = criar("h1", "titulo-grande", "Pra onde eu vou?");
  titulo.tabIndex = -1;
  trocarTela(desenho("inicio"), titulo, criar("p", ...), criar("p", ...),
    botao("Começar", "botao-fofo principal", () => mostrarPergunta("inicio")));
}
```
- Zera a memória: apaga as migalhas e desliga o interruptor.
- `titulo.tabIndex = -1`: permite que o JavaScript coloque o foco no título (normalmente um h1 não recebe foco).
- `() => mostrarPergunta("inicio")`: uma **mini-função** (a "setinha"). Quer dizer: "quando clicarem, chame `mostrarPergunta` com `"inicio"`". Sem a setinha, a pergunta seria mostrada **na hora**, e não no clique.

#### 7. As bolinhas de progresso
```js
function passos() {
  const linha = criar("div", "passos");
  linha.setAttribute("aria-hidden", "true");
  caminho.forEach(() => linha.append(criar("span", "feito")));
  linha.append(criar("span", "agora"));
  return linha;
}
```
- `aria-hidden="true"`: o leitor de tela ignora as bolinhas, porque são só enfeite.
- `caminho.forEach(...)`: "para **cada** item da lista `caminho`, faça...". Aqui: coloque uma bolinha `feito`. Se você respondeu 2 perguntas, aparecem 2 bolinhas.
- No fim, uma bolinha comprida `agora` mostra onde você está.

#### 8. Mostrar uma pergunta (o coração do app)
```js
function mostrarPergunta(id) {
  const p = PERGUNTAS[id];
```
- `PERGUNTAS[id]`: abre o cardápio na página com aquele nome. Se `id` for `"alerta"`, `p` passa a ser a pergunta dos sinais de alerta.

```js
  const titulo = criar("h1", "titulo", p.titulo);
  titulo.tabIndex = -1;
  const partes = [passos(), titulo];
```
- Começa uma lista `partes` com as bolinhas e o título.

```js
  if (p.apoio) partes.push(criar("p", "apoio", p.apoio));
  if (p.lista) {
    const lista = criar("ul", "sinais");
    p.lista.forEach((item) => lista.append(criar("li", "", item)));
    partes.push(lista);
  }
```
- `.push(...)`: coloca mais um item **no fim** da lista.
- Se a pergunta tem um texto de apoio, ele entra. Se tem uma lista (como os 8 sinais de alerta), monta um `<ul>` com um `<li>` para cada sinal.

```js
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
```
- Para **cada resposta possível** (`op`), cria um botão.
- `` `botao-fofo${...}` ``: texto com crases (*template string*). O `${ }` encaixa um pedaço calculado dentro do texto.
- `op.forte ? " forte" : ""`: é um **"se... senão" de uma linha só**. "Se `op.forte` for verdade, use `" forte"`; senão, use nada." O botão "Sim, tem algum desses" fica rosa porque tem `forte: true`.
- O que acontece **no clique**, nesta ordem:
  1. Se a resposta tem `cuidado: true` (bebê, gestante, idoso), liga o interruptor.
  2. `caminho.push(id)`: guarda a migalha ("passei pela pergunta tal").
  3. `seguir(op.vai)`: vai para a próxima página do livro-jogo.

```js
  if (caminho.length) partes.push(botao("Voltar", "botao-texto", voltar));
  trocarTela(...partes);
}
```
- `caminho.length`: quantas migalhas existem. Se for 0 (primeira pergunta), não tem botão Voltar, porque não há para onde voltar.
- Por fim, coloca tudo na mesa.

#### 9. Decidir: pergunta ou resultado?
```js
function seguir(destino) {
  if (PERGUNTAS[destino]) mostrarPergunta(destino);
  else mostrarResultado(cuidado && SOBE_UM[destino] ? SOBE_UM[destino] : destino);
}
```
- "Existe uma pergunta com esse nome? Então mostre a pergunta."
- "Senão, é um resultado." E aí entra a regra do cuidado:
  - `cuidado && SOBE_UM[destino]`: "o interruptor está ligado **E** esse destino tem um degrau acima?". O `&&` quer dizer **e**.
  - Se sim, mostra o degrau acima (casa vira UBS). Se não, mostra o destino normal.

#### 10. Voltar
```js
function voltar() {
  const anterior = caminho.pop();
  if (anterior === "quem") cuidado = false;
  mostrarPergunta(anterior);
}
```
- `caminho.pop()`: **tira** a última migalha da lista e a entrega. É a pergunta anterior.
- `===`: compara se é exatamente igual.
- Se voltou para "Para quem é o atendimento?", desliga o interruptor, porque a pessoa vai escolher de novo.

#### 11. Mostrar o resultado
```js
function mostrarResultado(id) {
  const r = RESULTADOS[id];
  const cartao = criar("article", `resultado ${r.nivel}`);
```
- Pega o resultado no cardápio. A classe vira, por exemplo, `resultado upa`, e o CSS pinta o cartão de pêssego.

```js
  const ehMente = id.startsWith("mente");
```
- `startsWith("mente")`: "o nome começa com *mente*?". Se sim, o desenho é o coração.

```js
  [r.ligar, r.ligar2].filter(Boolean).forEach((l) => {
    const link = criar("a", "botao-fofo forte", l.texto);
    link.href = `tel:${l.numero}`;
    cartao.append(link);
  });
```
- Monta uma lista com os dois telefones possíveis.
- `.filter(Boolean)`: **joga fora** o que estiver vazio. Se o resultado não tem `ligar2`, ele some da lista.
- `tel:192`: no celular, tocar nesse link **já abre a ligação**.

```js
  const partes = [cartao];
  if (r.respirar) partes.push(respiracao());
  partes.push(botao("Começar de novo", "botao-fofo centro", mostrarInicio));
```
- Se o resultado é de saúde mental (`respirar: true`), coloca o exercício de respiração embaixo.

#### 12. A bolinha da respiração
```js
const fases = [
  ["Puxe o ar devagar", "enche"],
  ["Segure um pouquinho", "cheia"],
  ["Solte o ar devagar", "esvazia"],
];
let vez = 0;
let relogio = null;
```
- `fases`: uma lista de pares (texto, classe do CSS).
- `vez`: conta quantas fases já passaram.
- `relogio`: vai guardar o "despertador". `null` quer dizer "ainda não tem nenhum".

```js
const passo = () => {
  const [texto, classe] = fases[vez % fases.length];
  guia.textContent = texto;
  bola.className = `bola ${classe}`;
  vez += 1;
};
```
- `vez % fases.length`: o `%` é o **resto da divisão**. Como são 3 fases: 0, 1, 2, 0, 1, 2... É como o **ponteiro do relógio** que volta ao 12 depois de dar a volta.
- `const [texto, classe] = ...`: abre o par e põe cada parte numa caixinha.
- Troca o texto e a classe. O CSS faz a bola crescer ou encolher em 4 segundos.

```js
relogio = setInterval(passo, 4000);
```
- `setInterval`: um **despertador que toca de novo e de novo**. A cada 4000 milissegundos (4 segundos), chama `passo`.
- `clearInterval(relogio)`: desliga o despertador (botão "Parar").

#### 13. Ligar o app
```js
const pedido = location.hash.replace("#resultado-", "");
if (location.hash.startsWith("#resultado-") && RESULTADOS[pedido]) mostrarResultado(pedido);
else mostrarInicio();
```
- `location.hash`: o pedaço do endereço depois do `#`.
- Se o endereço terminar em `#resultado-upa`, o app abre direto no resultado da UPA. Isso serve para tirar prints e testar.
- Se não, mostra a tela de começo. **É essa a última linha que dá a partida em tudo.**

#### O caminho completo, do clique à tela
1. A página abre, e a última linha chama `mostrarInicio()`.
2. Você toca em **Começar**, e `mostrarPergunta("inicio")` é chamada.
3. Você escolhe "Estou sentindo alguma coisa no corpo". O botão guarda `"inicio"` no `caminho` e chama `seguir("quem")`.
4. `"quem"` é uma pergunta, então aparece a próxima tela.
5. ...e assim por diante, até que `vai:` aponte para um nome que **não** é pergunta. Então `seguir` chama `mostrarResultado`.

### O que aprendi (e os erros no caminho)
- **Print cortado não era erro do site.** As primeiras fotos de teste saíram com o texto cortado na direita. O culpado era o Chrome "sem janela" (*headless*), que não aceita janela menor que ~500px. Tirando a foto com 500px de largura, ficou tudo certo. Lição: antes de "consertar", confira se o problema é do código ou da ferramenta.
- O botão "Começar de novo" estava com o texto à esquerda, diferente do "Começar". Criei a classe `.centro` para centralizar.
- Separar **roteiro** (`perguntas.js`) de **motor** (`app.js`) deixa fácil mudar um texto sem mexer no código que funciona.

---

## 16/12/2026 — Visual mais adulto

### Por quê
Olhando o app pronto, **eu achei as cores muito infantis** (decisão minha). Fizemos uma primeira versão mais séria. Ainda vou trazer referências para ajustar em cima dela.

### O que deixava com cara de criança
- A fonte arredondada **Fredoka** nos títulos.
- Os tons pastel (lavanda, rosa, menta).
- Os botões "de jogo", com borda grossa e sombra dura embaixo.
- Os desenhos com contorno grosso. O coração da saúde mental tinha até carinha.

### Onde mudou / o que mudou
- **css/estilo.css**: paleta nova. As variáveis agora têm nome de **função**, não de cor: `--fundo`, `--tinta`, `--primaria`, `--alerta`. Assim, se a cor mudar de novo, o nome continua fazendo sentido (antes era `--lavanda`, e se ela virasse verde o nome ficaria mentindo).
  - Fundo off-white quentinho `#F6F5F1`, texto quase preto `#1E2B2F`.
  - Cor principal: verde-petróleo `#1F5E5A` (passa calma e confiança, comum em saúde).
  - Vermelho sério `#B4232F` para emergência e para a faixa do 192, agora com letra branca.
  - Botões com borda fina, cantos menos redondos e sombra bem leve.
  - As bolinhas de progresso viraram tracinhos.
  - Cada resultado ganhou uma **faixa colorida no topo**: verde (casa), azul (UBS), âmbar (UPA) e vermelho (emergência).
- **index.html**: troquei a fonte Fredoka pela **Manrope** e mudei a cor do `theme-color` (a cor da barra do navegador no celular).
- **js/desenhos.js**: só troquei as cores e afinei o contorno (de 3 para 2). Tirei a carinha do coração.
- **img/icone.svg**: ícone novo, uma cruz branca no fundo verde-petróleo.

### Um truque novo de CSS: a variável `--cor`
```css
.resultado {
  border-top: 5px solid var(--cor, var(--primaria));
}
.resultado.ubs { --cor: #3a5f8a; }
```
- `var(--cor, var(--primaria))`: "use a cor guardada em `--cor`. Se não tiver nenhuma, use a `--primaria`". O segundo valor é um **plano B**.
- `.resultado.ubs { --cor: ... }`: quando o cartão é de UBS, ele guarda azul dentro de `--cor`.
- É como uma camiseta de uniforme: o modelo é o mesmo para todos, só muda a cor do time. Escrevo a regra da faixa **uma vez só**, e cada resultado escolhe a sua cor.

### O que aprendi
- Para um app de saúde parecer "adulto", quem mais pesa é a **fonte** e os **botões**, mais até do que as cores.
- Dar às variáveis um nome pela função (`--primaria`) em vez da cor (`--lavanda`) facilita trocar o visual depois.

---

## 16/12/2026 — Referências de design (achadas por mim)

Ainda **não gostei** do visual verde-petróleo, então fui atrás de referências (feito por mim):

- **Voa**: https://voa.health/
  - Fundo branco, muito espaço vazio e tudo bem limpo.
  - Título grande com fonte **serifada** (aquela com "pezinhos", tipo de livro), elegante.
  - Botões **pretos**, com cantos arredondados.
  - Detalhes em **roxo**, com ícones pequenos dentro de bolinhas lilás clarinho.
  - Mostra a tela do app de verdade como se fosse uma foto.
- **Ada**: https://about.ada.com/about-us/about-ada/
  - Topo com degradê **azul bem clarinho**.
  - Títulos em fonte **sem serifa, bem grossa**, cor azul-marinho.
  - Botões azul-marinho em formato de **pílula** (bem redondos nas pontas).
  - Fotos de pessoas reais (inclusive idosos usando o celular), recortadas em formas arredondadas.

O que os dois têm em comum: muito branco, poucas cores, botão escuro e um tom só de destaque.

### Decisão: misturar os dois (decisão minha)
Escolhi **misturar** Voa e Ada, mas **sem branco**, porque fundo branco não me agrada. As cores ficam azul, lilás e preto. Vamos testando.

### Onde mudou / o que mudou
- **css/estilo.css**:
  - Fundo com **degradê** de lilás para azul clarinho (`linear-gradient`).
  - Cartões e botões ficaram **meio transparentes** (`rgb(255 255 255 / 45%)`). O `/ 45%` quer dizer "45% visível", então o lilás do fundo aparece por trás e nada fica branco puro.
  - Botão principal **preto em formato de pílula**, como na Ada (`border-radius: 999px`: um arredondado tão grande que as pontas viram meia-lua).
  - Título da tela inicial com fonte **serifada** (Instrument Serif), como na Voa.
  - Nova cor de destaque **lilás forte** `#6B4FD8` no tracinho de progresso, na borda ao passar o mouse e no contorno do foco.
  - O vermelho continua na emergência e na faixa do 192, porque emergência precisa chamar atenção.
- **js/desenhos.js**: desenhos recoloridos em lilás e azul.
- **index.html**: entrou a fonte Instrument Serif, e a cor da barra do celular agora é lilás.
- **img/icone.svg**: fundo do ícone agora quase preto.

### O que aprendi
- O link que eu copiei do Google vinha cheio de coisa depois do `?` (`utm_source`, `gclid`...). Isso é **rastreamento de anúncio**, não faz parte do endereço do site. Dá para apagar tudo do `?` em diante e o link continua funcionando.

---

## 16/12/2026 — Visual do meu portfólio + animações

### Por quê
A versão lilás e azul **ficou horrível** na minha opinião (deixei guardada só no diário). O que eu queria mesmo era o estilo do **meu portfólio** (pasta `07 PORTFOLIO`). Também achei o app **sem graça**, sem animação nenhuma, principalmente no celular.

### Onde mudou / o que mudou
- **css/estilo.css**: reescrito com as cores do portfólio (copiadas do `css/variaveis.css` de lá):
  - Fundo quase preto `#0E0D12`, cartões `#17151E` com borda fina `#2A2633`.
  - Lilás `#C084FC` como destaque, rosa `#F472B6` e verde `#34D399`.
  - Fontes iguais às do portfólio: **Poppins** nos títulos e **Inter** no texto.
  - Botão principal lilás em **pílula** e com brilho em volta.
  - Cada resultado tem uma faixa no topo com a cor do caso: verde (casa), azul (UBS), amarelo (UPA) e vermelho (emergência).
- **js/app.js**: um **selinho verde** "Orientação gratuita e anônima" na tela inicial, igual ao "Disponível para novas oportunidades" do portfólio.
- **js/desenhos.js**: desenhos com contorno lilás e preenchimento escuro.
- **index.html** e **img/icone.svg**: fontes novas, barra do celular escura e ícone escuro com cruz lilás.

### As animações (todas no CSS)
- **Entrada da tela:** cada pedaço sobe e aparece, **um depois do outro**, como cartas sendo colocadas na mesa.
- **Botões de resposta:** entram em fila, logo depois do título.
- **Desenho:** fica **flutuando** devagar, subindo e descendo.
- **Selinho verde:** a bolinha "respira", com um anel que cresce e some.
- **Fundo:** o brilho lilás e rosa se mexe bem devagar (16 segundos para ir e voltar).
- **Botão de ligar para o SAMU:** tem um anel vermelho pulsando, para chamar atenção.
- **Toque no celular:** o botão "afunda" um pouco (`scale(0.97)`), e tirei o "flash" azul que o celular mostra ao tocar.
- **Acessibilidade:** quem ativou "reduzir movimento" no celular não vê **nenhuma** animação.

#### Como uma animação de CSS funciona
```css
@keyframes subir {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: none; }
}
```
- `@keyframes subir`: cria uma animação com o nome `subir`. É como um **flipbook**: você diz como é o primeiro desenho e o último, e o navegador desenha o meio.
- `from`: o começo. `opacity: 0` é invisível, e `translateY(24px)` é 24 pixels mais para baixo.
- `to`: o final. Visível e no lugar certo.

```css
.tela > * {
  animation: subir 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(var(--i, 0) * 70ms);
}
```
- `.tela > *`: "todo filho direto da tela" (o título, o texto, os botões...).
- `subir 0.6s`: usa a animação `subir`, que dura 0,6 segundo.
- `cubic-bezier(...)`: o **jeito** do movimento. Esse começa rápido e freia no final, como um carro estacionando. É a mesma curva do portfólio.
- `both`: antes de começar, já fica no estado do `from` (invisível). Sem isso, a peça "piscaria" antes de animar.
- `animation-delay`: quanto tempo **esperar** antes de começar. `var(--i, 0) * 70ms` quer dizer: "pegue o número da peça e multiplique por 70 milissegundos". A peça 0 começa na hora, a peça 1 espera 70ms, a peça 2 espera 140ms... Por isso elas entram em fila.

#### A linha de JavaScript que numera as peças
No `js/app.js`, dentro da função `trocarTela`:
```js
function trocarTela(...partes) {
  partes.forEach((parte, i) => parte.style.setProperty("--i", i)); // ordem de entrada
  tela.replaceChildren(...partes);
```
- `function trocarTela(...partes)`: a função que troca o que aparece na tela. Os `...` (três pontinhos) querem dizer "pode mandar quantas peças quiser, que eu junto todas numa lista chamada `partes`".
- `partes.forEach(...)`: "para **cada** peça da lista, faça isto". É como uma professora passando de carteira em carteira.
- `(parte, i) =>`: em cada volta, `parte` é a peça da vez e `i` é a **posição** dela na fila. Atenção: o JavaScript começa a contar do **0**, então a primeira peça é 0, a segunda é 1...
- `parte.style.setProperty("--i", i)`: grava na peça uma variável de CSS chamada `--i` com o número dela. É como colar uma **senha de fila** na peça: 0, 1, 2, 3...
- `tela.replaceChildren(...partes)`: tira tudo o que estava na tela e coloca as peças novas (essa linha já existia).

**O caminho completo:** você toca num botão → o app chama `trocarTela` com as peças da próxima tela → o `forEach` cola a senha em cada uma → as peças entram na página → o CSS lê a senha (`var(--i)`), calcula quanto cada uma espera e faz todas subirem em fila.

#### O selinho (também no app.js)
```js
const selo = criar("p", "selo", "Orientação gratuita e anônima");
```
- `const selo`: cria uma caixinha chamada `selo`.
- `criar("p", "selo", "...")`: usa a nossa receita `criar` para fabricar um parágrafo (`p`), com a classe `selo` e esse texto.
- Depois, `selo` entra na lista de peças da tela inicial, entre o desenho e o título.
- A bolinha verde **não** está no texto. Ela é desenhada pelo CSS (`.selo::before`), então o leitor de tela não lê "bolinha".

### O que aprendi
- Ter um estilo **meu** (o do portfólio) funcionou melhor do que copiar sites de outras empresas.
- No fundo escuro, os desenhos precisaram trocar de cor: o contorno preto sumia, então virou **lilás**.
- Animação boa é **rápida** (menos de 1 segundo) e entra em **fila**. Tudo aparecendo junto parece um "pulo".

---

## 16/12/2026 — Tela inicial mais completa

### Por quê
**Eu achei a tela inicial muito vazia**: só desenho, título, dois parágrafos e um botão. Escolhi (decisão minha) colocar duas seções embaixo do botão "Começar":
- **Como funciona**: 3 passos numerados (01, 02, 03).
- **Onde ser atendido**: 4 cartões, um para cada lugar (em casa, UBS, UPA e emergência), cada um com a sua cor. Isso já **ensina** a pessoa sobre a rede do SUS, que é o tema do hackathon.

Também pensamos em "Números úteis" (192, 193, 188, 136), mas **deixei para depois** (decisão minha).

### Onde mudou / o que mudou
- **js/perguntas.js**: no fim do arquivo, duas listas novas com os textos: `COMO_FUNCIONA` e `LUGARES`. Os textos continuam todos no mesmo arquivo, como combinamos: para mudar uma frase, é só mexer aqui.
- **js/app.js**: quatro funções novas, que montam as seções, e duas linhas a mais na `mostrarInicio`.
- **css/estilo.css**: o visual das seções. A etiqueta `// passos`, em fonte de código e lilás, é igual às do portfólio. Os cartões dos lugares ficam em 2 colunas, e em celular bem estreito (até 360px) viram 1 coluna. Os cartões também entram em fila, com animação.

### O JavaScript novo, linha por linha

#### 1. Os textos (perguntas.js)
```js
const LUGARES = [
  { nivel: "casa", nome: "Em casa", texto: "Sintomas leves, que..." },
  { nivel: "ubs", nome: "UBS", texto: "Consultas, vacinas..." },
  ...
];
```
- `const LUGARES`: uma caixinha chamada `LUGARES`. Escrevi em MAIÚSCULAS porque é um texto fixo, que o app só lê e nunca muda.
- `[ ... ]`: os colchetes criam uma **lista** (em inglês, *array*). É como uma pilha de fichas.
- `{ nivel: ..., nome: ..., texto: ... }`: cada par de chaves é **uma ficha** com três campos. É como um cadastro: campo "nome", campo "texto"...
- `nivel` é o nome da cor (`casa`, `ubs`...). Ele vira a classe do CSS, e é a classe que escolhe a cor.

#### 2. A receita de seção (app.js)
```js
function secao(etiqueta, titulo) {
  const bloco = criar("section", "secao");
  bloco.append(criar("p", "etiqueta", `// ${etiqueta}`), criar("h2", "titulo-secao", titulo));
  return bloco;
}
```
- `function secao(etiqueta, titulo)`: uma receita que recebe dois ingredientes, a etiqueta (ex.: `"passos"`) e o título (ex.: `"Como funciona"`).
- `criar("section", "secao")`: fabrica uma `<section>` vazia, com a classe `secao`. É a "caixa" da seção.
- `bloco.append(...)`: **coloca dentro** da caixa o que vier entre os parênteses, na ordem.
- `` `// ${etiqueta}` ``: esse texto usa **crase** (`` ` ``) em vez de aspas. Com crase, o `${...}` é trocado pelo valor da variável. Se `etiqueta` for `"passos"`, o resultado é `"// passos"`. É como um formulário com lacuna: "Olá, ___!".
- `return bloco`: entrega a caixa pronta para quem chamou a receita.

Fiz essa receita porque as duas seções começam igual (etiqueta + título). Assim escrevo isso **uma vez só**.

#### 3. Como funciona
```js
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
```
- `secao("passos", "Como funciona")`: usa a receita de cima e já ganha a caixa com etiqueta e título.
- `criar("ol", "passo-a-passo")`: `ol` é uma **lista numerada** do HTML. Ela avisa ao leitor de tela que é "lista de 3 itens".
- `COMO_FUNCIONA.forEach((p, i) => { ... })`: passa por **cada ficha** dos passos. `p` é a ficha da vez, e `i` é a posição dela (começa no **0**).
- `criar("li")`: um item da lista.
- `String(i + 1)`: `i + 1` transforma 0, 1, 2 em 1, 2, 3. O `String(...)` transforma o número em **texto**.
- `.padStart(2, "0")`: "complete pela **esquerda** com `0` até ter 2 caracteres". Então `"1"` vira `"01"`. É como o número da camisa de futebol no álbum de figurinhas.
- `criar("strong", "", p.titulo)`: o título do passo em negrito. As aspas vazias `""` dizem "sem classe".
- `lista.append(item)`: põe o item pronto na lista.
- No final, a lista vai para dentro do bloco, e o bloco é entregue com `return`.

#### 4. Onde ser atendido
```js
LUGARES.forEach((l) => {
  const item = criar("li", `lugar ${l.nivel}`);
  item.append(criar("strong", "", l.nome), criar("span", "", l.texto));
  grade.append(item);
});
```
- `` `lugar ${l.nivel}` ``: monta duas classes de uma vez. Para a UBS fica `"lugar ubs"`. A classe `lugar` dá o formato do cartão, e a classe `ubs` dá a cor azul. É a mesma ideia da "camiseta de uniforme" do `--cor`.
- O resto é igual ao de cima: fabricar, encher e colocar na grade.

#### 5. Ligando tudo na tela inicial
```js
botao("Começar", "botao-fofo principal", () => mostrarPergunta("inicio")),
secaoComoFunciona(),
secaoLugares()
```
- Antes, o botão "Começar" era a última peça da tela. Agora, depois dele, entram as duas seções.
- `secaoComoFunciona()`: os **parênteses** fazem a receita **rodar agora** e devolver a seção pronta.
- Como elas passam pela `trocarTela`, também ganham a "senha de fila" (`--i`) e entram com animação.

**O caminho:** o app abre → `mostrarInicio()` → ela chama `secaoComoFunciona()` e `secaoLugares()` → cada uma chama `secao(...)` para fazer a caixa → enche com as fichas do `perguntas.js` → devolve a seção pronta → `trocarTela` coloca tudo na página, em fila.

### O que aprendi (e os erros no caminho)
- **Hover que não funcionava:** eu queria que o cartão do lugar subisse ao passar o mouse (`transform`). Mas o cartão já tinha uma animação de entrada que também mexe no `transform`, e a **animação manda mais** que o hover. Resultado: o cartão não subia. Troquei por acender a borda com a cor do lugar, que não briga com a animação.
- Antes de escrever "nada fica salvo", conferi no código que o app não guarda nada no aparelho (não usa `localStorage`). **Só escrevo o que é verdade.**

---

## 16/12/2026 — Mapa animado (pedido meu)

### Onde mudou
- `index.html`: no desenho do mapa (seção "Perto de você"), entrou uma linha nova, o **caminho**. O círculo clarinho em volta do "Você está aqui" ganhou o nome `mapa__radar`.
- `css/site.css`: um bloco novo de animações do mapa, logo antes de "as partes da página aparecem quando você rola até elas".

### O que mudou
O mapa estava parado. Agora ele tem três movimentos, **todos feitos só com CSS** (sem JavaScript):
1. **Radar:** uma onda verde sai do "Você está aqui", cresce e some, sem parar. É como a pedrinha jogada no lago.
2. **Alfinetes pulando em fila:** cada unidade dá um pulinho, uma depois da outra, como a "ola" no estádio.
3. **Caminho de bolinhas:** uma trilha pontilhada sai de você e vai até a UBS mais perto. As bolinhas andam, como formiguinhas numa fila.

Quem desligou as animações no aparelho continua vendo o mapa parado, porque o `base.css` já desliga todas.

### Como funciona (CSS)
- `transform-box: fill-box`: no SVG, o "ponto de apoio" de um desenho fica, por padrão, no canto da **folha inteira**. Com essa linha, o ponto de apoio passa a ser o **próprio desenho**. Sem ela, o radar cresceria a partir do canto do mapa, e não de você.
- `transform-origin: 50% 100%`: o alfinete se apoia **no pé** (meio de baixo), como uma pessoa pulando. Já o radar usa `center` para crescer a partir do meio.
- `@keyframes radar`: começa com metade do tamanho (`scale(0.5)`) e meio visível, e termina com o dobro do tamanho (`scale(2)`) e invisível (`opacity: 0`).
- `@keyframes alfinete`: o pulo acontece só no começo (até 30% do tempo). No resto, o alfinete descansa. No `20%`, ele "amassa" ao cair (`scale(1.1, 0.9)`: fica mais largo e mais baixo), como uma bola quicando.
- `nth-of-type(2)`, `(3)` e `(4)` com `animation-delay`: cada alfinete começa 0,4 segundo depois do anterior. É isso que faz a "ola".
- O caminho é uma linha com `stroke-dasharray: 0.1 10`: um tracinho quase sem tamanho e depois um espaço de 10. Com a ponta redonda (`stroke-linecap: round`), o tracinho vira **bolinha**.
- `@keyframes andar` muda o `stroke-dashoffset`, que é "de onde o pontilhado começa". Mudando isso sem parar, as bolinhas parecem andar. O valor `-10.1` é o tamanho exato de um "tracinho + espaço", então a volta emenda sem dar pulo.

### O que aprendi (e os erros no caminho)
- Primeiro usei para os alfinetes a animação `pulo`, que já existia, esticada para 3,2 segundos. Ficou um **sobe-desce lento**, e não um pulo. Então criei uma animação só para eles, com o pulo rápido no começo e um descanso depois.
- O caminho foi desenhado **antes** do círculo do "Você está aqui" no HTML. No SVG, o que vem depois fica **por cima**. Assim, o círculo esconde o começo da trilha.
- Tirei uma foto do mapa num navegador escondido para conferir. O caminho saiu no lugar certo, pela rua, até a UBS.

---

## 16/12/2026 — Topo mais vivo (escolhas minhas)

### Onde mudou
- `css/site.css`: na parte do topo (`.topo__links`), mais o bloco novo do `html` e a animação `encolher`.
- `js/site.js`: um pedaço novo, o "vigia", entre o carrossel e o final do arquivo.

### O que mudou
Escolhi três coisas para o topo da página do computador:
1. **Linha nos links:** quando o mouse passa por cima de um link, uma linha verde cresce embaixo dele, do meio para os lados.
2. **Topo que encolhe:** ao descer a página, o topo fica mais fino e ganha uma sombra. Ele vai de 81 para 65 pixels de altura.
3. **Mostrar onde estou:** enquanto a pessoa rola, o link da seção que está na tela fica verde e sublinhado. É como o "você está aqui" do mapa do shopping.

De bônus, ao clicar num link, a página **desce devagar** (`scroll-behavior: smooth`) e para um pouco antes do título, para o topo não cobrir o título (`scroll-padding-top: 90px`).

### Como funciona (CSS)
- **A linha:** cada link ganhou um `::after`, que é um "pedaço extra" desenhado pelo CSS, sem existir no HTML. Ele é uma barrinha de 2px embaixo do link. Começa com `transform: scaleX(0)`, ou seja, **largura zero** (está lá, mas espremida até sumir). No `:hover`, vira `scaleX(1)`, o tamanho inteiro. O `transition` faz essa troca acontecer aos poucos, em 0,3 segundo.
- O link marcado ganha a classe `ativo`, que acende a mesma linha. Assim o hover e o "onde estou" usam **o mesmo desenho**.
- **Topo que encolhe:** usei `animation-timeline: scroll()`. Uma animação normal anda com o **relógio**. Esta anda com a **rolagem da página**: rolou um pouco, a animação anda um pouco. O `animation-range: 0 120px` diz que tudo acontece nos primeiros 120px rolados. Depois disso, o topo fica encolhido. É como um zíper: puxando, ele fecha, e voltando, ele abre.
- Fica dentro de um `@supports`, igual às seções que aparecem ao rolar. O navegador que não sabe fazer isso mostra o topo normal, sem quebrar nada.

### Como funciona (JavaScript) — o "vigia"
O CSS sozinho não sabe qual seção está na tela agora. Para isso usei um **IntersectionObserver**, um "vigia" que o navegador já tem pronto. Ele fica olhando os elementos e avisa quando um deles **entra ou sai** de uma área da tela.

```js
var links = document.querySelectorAll(".topo__links a");
```
- `var links`: cria uma caixinha chamada `links`.
- `document`: a página inteira.
- `.querySelectorAll(".topo__links a")`: "procure **todos** os `<a>` que estão dentro de `.topo__links`". O resultado é a lista dos 5 links do topo (O Souin, Como funciona, A Annie, Resumo, Mapa).

```js
var vigia = new IntersectionObserver(
  function (mudancas) { ... },
  { rootMargin: "-45% 0px -54% 0px" }
);
```
- `new IntersectionObserver(...)`: **contrata** um vigia novo. O `new` quer dizer "crie um novo a partir deste molde".
- Ele recebe **duas coisas**, separadas por vírgula:
  1. Uma **função** (`function (mudancas) {...}`): é o "o que fazer quando algo mudar". O vigia chama essa função sozinho e entrega a lista `mudancas`, com o que entrou ou saiu.
  2. As **regras** (`{ rootMargin: ... }`): onde o vigia deve olhar.
- `rootMargin: "-45% 0px -54% 0px"`: as quatro medidas são, na ordem, **em cima, direita, embaixo, esquerda**. Os números negativos encolhem a área: tira 45% de cima e 54% de baixo. Sobra só uma **faixa fininha no meio da tela** (1% da altura). É como olhar a página por uma fresta de porta: só a seção que está passando pela fresta conta.

Dentro da função:
```js
mudancas.forEach(function (mudanca) {
  if (!mudanca.isIntersecting) return;
  var id = mudanca.target.id;
```
- `mudancas.forEach(...)`: "para **cada** mudança da lista, faça isto".
- `mudanca.isIntersecting`: é `true` (verdadeiro) se a seção **entrou** na fresta e `false` se **saiu**.
- O `!` quer dizer "**não**". Então `if (!mudanca.isIntersecting) return;` diz: "se a seção **não** está na fresta, pare aqui (`return`) e não faça nada". Só nos interessa quem **entrou**.
- `mudanca.target`: a seção que entrou. `.id`: o nome dela, por exemplo `"mapa"`.

```js
links.forEach(function (link) {
  var eDessa = link.getAttribute("href") === "#" + id;
  link.classList.toggle("ativo", eDessa);
  if (eDessa) link.setAttribute("aria-current", "true");
  else link.removeAttribute("aria-current");
});
```
- Agora passamos por **cada um dos 5 links**.
- `link.getAttribute("href")`: lê para onde o link aponta, por exemplo `"#mapa"`.
- `"#" + id`: junta o `#` com o nome da seção, e `"mapa"` vira `"#mapa"`.
- `===`: "é **exatamente igual**?". A resposta (verdadeiro ou falso) vai para a caixinha `eDessa` ("é desta seção?").
- `link.classList.toggle("ativo", eDessa)`: `toggle` é um **interruptor**. Se `eDessa` for verdadeiro, **liga** a classe `ativo`. Se for falso, **desliga**. Assim, só o link certo fica aceso e os outros apagam.
- `aria-current`: um aviso **para leitores de tela** (programas que leem a página em voz alta para quem não enxerga). Diz "este é o link da parte atual". `setAttribute` coloca o aviso e `removeAttribute` tira.

Por último, mandamos o vigia olhar as seções:
```js
links.forEach(function (link) {
  var secao = document.querySelector(link.getAttribute("href"));
  if (secao) vigia.observe(secao);
});
vigia.observe(document.querySelector(".destaque"));
```
- Para cada link, `link.getAttribute("href")` dá `"#mapa"`, e `document.querySelector("#mapa")` acha **a seção** com esse nome. O mesmo texto serve para os dois!
- `if (secao)`: só continua se a seção existir de verdade. É uma proteção para não dar erro se um dia um link apontar para algo que sumiu.
- `vigia.observe(secao)`: "vigia, fique de olho nesta".
- A última linha manda vigiar também o **destaque** (o começo da página). Ele não tem `id`, então nenhum link combina com ele, e todos apagam. Sem essa linha, ao voltar para o começo, o "O Souin" continuaria aceso.

**O caminho:** a página abre → o vigia é contratado → recebe as 5 seções e o destaque para olhar → a pessoa rola → uma seção passa pela fresta do meio da tela → o vigia chama a função → a função descobre o nome da seção → passa pelos 5 links, acende o certo e apaga os outros → o CSS desenha a linha verde.

### O que aprendi (e os erros no caminho)
- Primeiro deixei o link ativo em **negrito**. Mas negrito deixa a palavra mais larga, e os outros links "pulavam" para o lado a cada troca. Tirei o negrito e deixei só a cor e a linha.
- Esqueci no começo que, voltando ao topo, o último link ficava aceso. Resolvi mandando o vigia olhar o destaque também.
- Para testar, tirei fotos da página "pulando" direto para uma seção (`index.html#mapa`), e elas saíram **em branco**. Não era defeito do site, era da ferramenta de foto. Testei de novo com uma ferramenta que **clica** nos links como uma pessoa. O topo encolheu de 81 para 65px, cada clique acendeu o link certo, e voltando ao começo todos apagaram.
- Nesse teste, "passar o mouse" pela ferramenta **rolava a página** sozinho e acendia o link errado. Também era coisa do teste, não do site. **Antes de dizer que quebrou, confiro se o erro é meu ou da ferramenta.**

---

## 16/12/2026 — Botão "Emergência 192" no topo (pedido meu)

### Onde mudou
- `index.html`: no topo, os dois botões agora ficam juntos numa caixinha `topo__acoes`. O novo é o primeiro.
- `css/site.css`: estilos `.topo__acoes` e `.botao--emergencia`, e a animação `tremer`.

### O que mudou
Ao lado do "Abrir o app" entrou uma **pílula com contorno vermelho**, um telefone e "Emergência 192". Quando o mouse passa, ela fica toda vermelha e o telefone **treme**, como um telefone tocando. O link é `tel:192`, o mesmo do app: no celular, ele abre a discagem.

Escolhemos o contorno, e não o botão cheio de vermelho, para ele não "gritar" mais que o "Abrir o app", mas continuar fácil de achar.

### Como funciona (CSS)
- `background: transparent`: fundo transparente, só o contorno (`border-color`) e o texto ficam vermelhos.
- `fill: currentColor` no desenho do telefone: o telefone usa **a mesma cor do texto**. Quando o texto fica creme no hover, o telefone fica creme também, sem precisar repetir a cor.
- `@keyframes tremer`: o telefone gira para um lado (`-14deg`) e para o outro (`14deg`), duas vezes, e volta.
- `.topo__acoes` com `display: flex` e `gap: 10px`: deixa os dois botões lado a lado, bem pertinho. Antes, cada botão ficaria a 32px do outro, a distância usada entre os pedaços do topo.
- Na tela média (até 1000px), quem é empurrado para a direita (`margin-left: auto`) agora é a caixinha com os dois botões. Antes era o botão sozinho. Se eu deixasse o jeito antigo, os **dois** botões seriam empurrados e ficariam separados.

### O que aprendi (e os erros no caminho)
- O espaço entre "Emergência" e "192" saiu **largo demais**. É que o botão (`.botao`) separa cada pedaço de dentro dele com 8px (`gap`), e o "192" estava num pedaço separado (`<b>`). Somou o espaço normal das palavras com os 8px. Juntei tudo num `<span>` só, e o espaço ficou normal.
- Conferi em foto com a tela grande, com o mouse em cima e com a tela média (900px).

---

## 16/12/2026 — App: conversa mais viva, voltar no topo e 192 em pílula (escolhas minhas)

### Onde mudou
- `app.html`: tirei a faixa "Emergência? Ligue 192". O topo do início ganhou a pílula do 192. A conversa ganhou o botão de voltar no topo, a barra de progresso e o balão da Annie digitando. O link "← Voltar" de baixo saiu.
- `css/app.css`: estilos `.pilula-192`, `.inicio__linha`, `.voltar-redondo`, `.progresso`, `.digitando` e as animações `encher`, `digitar` e `pontinho`. Também diminuí espaços perto do rodapé.
- Como os celulares do site do computador mostram o próprio app por dentro (`iframe`), tudo isso aparece lá também.

### O que mudou
1. **Voltar fácil de achar:** o link pequeno "← Voltar", lá embaixo, virou um **botão redondo com seta** no canto de cima, à esquerda, antes da foto da Annie. É o lugar onde quase todo app põe o voltar, então a pessoa procura ali sem pensar.
2. **Conversa com mais vida:**
   - O texto "Pergunta 3" virou uma **barra de progresso** com "Pergunta 3 de 5". Ao abrir a tela, a barra **anda um pouquinho**, como se tivesse acabado de avançar um passo.
   - Os balões chegam **um de cada vez**: a pergunta, a resposta da pessoa e então **três pontinhos pulando** (a Annie "digitando"). Os pontinhos somem e a pergunta nova aparece. Por último, chegam os botões de resposta e o "Toque e fale".
3. **192 em pílula:** a faixa vermelha do alto de todas as telas saiu. No início, entrou uma **pílula vermelha "📞 192"** no canto de cima, ao lado da logo. Nas outras telas, o 192 continua no menu de baixo, sempre à vista.
4. **Rodapé:** diminuí os espaços antes do aviso "não substitui um profissional de saúde".

### Como funciona (CSS)
- **Balões em fila:** `.chat > :nth-child(1)` quer dizer "o 1º filho do chat". Cada balão usa a animação `entrar` (que já existia) com um atraso diferente (`0.2s`, `0.7s`, `2.3s`...). É como uma fila de pessoas entrando por uma porta, uma depois da outra.
- **Pontinhos pulando:** cada pontinho sobe e desce (`pontinho`), e o 2º e o 3º começam um pouco depois (`animation-delay`). Isso faz a "ondinha" de quem está digitando.
- **O balão de digitando aparecer e sumir:** a animação `digitar` dura 2,3 segundos. Até 48% do tempo ele está invisível, de 56% a 92% fica à vista, e no fim **fecha** até a altura zero (`max-height: 0`). O `margin-bottom: -10px` desfaz o espaço que o chat deixa entre os balões, para não sobrar um buraco onde os pontinhos estavam.
- **Barra de progresso:** quanto está cheio vem de uma variável escrita no HTML (`style="--feito: 60%"`). É como a "camiseta de uniforme" do `--cor`: o HTML diz o número e o CSS desenha. A animação `encher` começa 20% antes (`calc(var(--feito) - 20%)`) e anda até o lugar certo.
- **Voltar redondo:** um `<a>` com 44px de largura e altura. 44px é o tamanho mínimo recomendado para um dedo acertar sem errar.
- **Pílula do 192:** a logo e a pílula ficam numa linha nova, `.inicio__linha`, com `justify-content: space-between`: uma vai para cada ponta.
- **Celular bem estreito (até 340px):** as peças do topo da conversa encolhem um pouco para caber numa linha só.

### O que aprendi (e os erros no caminho)
- **O balão de digitando encolhia desde o começo.** Na animação `digitar`, eu tinha escrito a altura zero só no último quadro (100%). Quando um quadro não diz o valor de uma coisa, o navegador vai mudando essa coisa **aos poucos desde o primeiro quadro**. Então o balão ia murchando o tempo todo, e os pontinhos apareciam achatados. A solução foi escrever a altura normal (`max-height: 46px`) também nos quadros do meio. **Lição: numa animação, o que precisa ficar parado tem que estar escrito em todos os quadros.**
- Para achar esse erro, eu "congelei" as animações em momentos exatos (0,9s, 1,6s, 2,25s e 3,5s) e tirei foto de cada um. Com uma foto tirada na hora errada, eu achava que estava tudo bem.
- **Quem desliga as animações no aparelho:** o `base.css` desliga todas as animações. Mas aí o balão de digitando **nunca fecharia** e ficaria para sempre na tela! Por isso coloquei uma regra que o esconde (`display: none`) para essas pessoas. Conferi no teste que ele some mesmo.
- O `app.js` antigo não é carregado pelo `app.html` novo. As telas trocam só com CSS (`:target`). Então essas mudanças são só de HTML e CSS.
- No celular de vitrine do site (278px de largura), o "Ler tudo" ainda desce para uma segunda linha. Num celular de verdade (a partir de 320px), cabe numa linha só.

---

## 16/12/2026 — O cartão "Emergência" agora liga para o 192 (percebido por mim)

### Onde mudou
- `app.html`: no início, em "Onde ser atendido", o cartão de Emergência.
- `css/app.css`: estilos `.lugar--liga` e `.lugar__link`, logo depois de `.lugar__icone`.

### O que mudou
Eu tinha colocado os quatro cartões de "Onde ser atendido" só como informação, e eles continuam assim. Mas o de Emergência dizia "Ligue 192" e **não ligava**. Numa emergência, a pessoa toca ali e nada acontece. Agora **tocar em qualquer parte desse cartão liga para o 192**, e o texto diz "Toque para ligar **192**". Os outros três continuam só informativos.

### Como funciona (HTML e CSS)
- No HTML, a palavra "Emergência" virou um link: `<a class="lugar__link" href="tel:192">`. O `tel:` faz o celular abrir a discagem já com o número.
- Mas um link sozinho só funciona **em cima da palavra**. Para o cartão todo funcionar, usei o truque do **"link esticado"**:
  - O cartão ganhou `position: relative`: ele vira a "moldura" de referência.
  - O link ganhou um `::after` (um pedaço extra que o CSS desenha) com `position: absolute` e `inset: 0`. Isso quer dizer: "cole nas 4 bordas da moldura". O pedaço invisível estica e cobre o cartão inteiro.
  - Como o pedaço faz parte do link, tocar nele é tocar no link. É como um **tapete invisível** em cima do cartão: pisou em qualquer lugar, tocou a campainha.
- Usei esse truque, e não um link em volta do cartão todo, para não mudar o HTML dos outros cartões nem o desenho deles.
- `:active` com `scale(0.97)`: o cartão "afunda" um pouquinho quando é tocado, para a pessoa sentir que funcionou.
- `:has(.lugar__link:focus-visible)`: quem navega pelo teclado vê uma borda vermelha em volta do cartão inteiro quando chega nele.

### O que aprendi
- **Texto que promete uma ação tem que fazer a ação.** "Ligue 192" num cartão parece um botão.
- Testei tocando em quatro pontos do cartão (os dois cantos, o ícone e o texto de baixo), e todos levam ao `tel:192`. Os outros três cartões continuam sem link.

---

## 16/12/2026 — Ficha mais esperta e a tela do Mapa (escolhas minhas)

### Onde mudou
- `app.html`: a ficha ganhou a barra "0 de 6 partes", e as opções "Não tenho", "Não tomo" e "Nenhuma" ganharam a marca `data-nada`. Entrou a **tela nova do mapa** (`id="mapa"`), depois da ficha. No `<head>` entrou o `js/ficha.js`.
- `js/ficha.js`: **arquivo novo**.
- `css/app.css`: estilos da ficha (ícone verde e barra grudada no alto), da tela do mapa (filtros e lista) e do menu (o item da tela aberta fica aceso).
- `css/base.css`: as animações de dentro do mapa (radar, alfinetes e caminho) **saíram do `site.css` e vieram para cá**. Assim, o site e o app usam a mesma animação, sem copiar.

### O que mudou
**Ficha**
1. Marcar **"Não tenho"** desmarca as outras alergias e apaga o "Outra". Marcar uma alergia, ou escrever no "Outra", desmarca o "Não tenho". O mesmo vale para "Não tomo" (remédios) e "Nenhuma" (doenças). Antes dava para marcar "Dipirona" e "Não tenho" juntos, o que não faz sentido.
2. No topo, uma **barra "2 de 6 partes"** que enche conforme a pessoa preenche. Ela **gruda no alto** enquanto a pessoa rola a ficha, que é comprida.
3. O **ícone de cada parte fica verde** quando ela tem algo marcado ou escrito. Dá para ver de longe o que falta.

**Mapa (tela nova)**
- Antes, o "Mapa" do menu, o atalho do início e o cartão da UBS levavam para `#mapa`, mas a tela não existia, e o app mostrava o início de novo.
- Agora tem: o botão redondo de voltar, o **mapa desenhado** (o mesmo do site, com radar, alfinetes pulando e o caminho até a UBS), **filtros em pílula** (Todas, UBS, UPA 24h, Hospital) e a **lista de 4 unidades fictícias**, com distância, horário e movimento agora, em verde, amarelo ou vermelho.
- Escolher um filtro **esconde as outras unidades** da lista e **apaga os alfinetes** delas no mapa.
- No menu de baixo, o item da tela aberta fica aceso (Início, Mapa ou Ficha).

### Como funciona (CSS)
- **Filtros sem JavaScript:** cada pílula é um `radio`, aquela bolinha de "escolha só um", escondida. O CSS pergunta com `:has`: "a tela do mapa **tem** o filtro UBS marcado?". Se tiver, esconde (`display: none`) toda unidade que **não** (`:not`) é UBS. É como um porteiro: "hoje só entra quem está de crachá azul".
- **Ícone verde:** `.ficha__grupo:has(input:checked)` quer dizer "a parte que tem alguma opção marcada". Para os campos de escrever, uso `:not(:placeholder-shown)`, ou seja, "o texto de exemplo **não** está aparecendo", porque a pessoa escreveu algo.
- **Barra que gruda:** `position: sticky` com `top: 0`. Ela rola normal até bater no alto e fica ali, como um ímã na porta da geladeira.
- **Menu aceso:** `.app:has(#mapa:target)` quer dizer "o app está mostrando a tela do mapa". Aí o link do mapa no menu fica claro.

### Como funciona (JavaScript) — `js/ficha.js`
O JavaScript faz duas coisas que o CSS não consegue: **desmarcar** opções e **contar** as partes.

```js
var ficha = document.querySelector(".ficha");
var grupos = ficha.querySelectorAll(".ficha__grupo");
var progresso = ficha.querySelector(".ficha__progresso");
var textoProgresso = progresso.querySelector(".progresso__texto");
```
- Quatro caixinhas (`var`) guardam as peças que vamos usar:
  - `ficha`: o formulário inteiro.
  - `grupos`: a **lista** das 6 partes (Idade, Sangue, Alergias, Remédios, Doenças, Contato). Tem `All` no nome porque pega **todas**.
  - `progresso`: a barra do topo.
  - `textoProgresso`: o texto "0 de 6 partes".
- Repare que busco dentro de `ficha.` e de `progresso.`, e não na página toda. É como procurar a chave **dentro da bolsa**, e não na casa inteira: é mais rápido e não pega coisa errada.

```js
function aoMudar(evento) {
  var mexido = evento.target;
  var grupo = mexido.closest(".ficha__grupo");
  var nada = grupo.querySelector("[data-nada]");
```
- `function aoMudar(evento)`: uma **receita** que roda toda vez que algo muda na ficha. O navegador entrega o `evento`, um "bilhete" contando o que aconteceu.
- `evento.target`: **quem** foi mexido, a opção tocada ou o campo onde a pessoa escreveu. Guardo em `mexido`.
- `mexido.closest(".ficha__grupo")`: `closest` quer dizer "o mais próximo". Ele sobe pelos "pais" do elemento até achar a parte (o cartão) onde ele está. É como perguntar "em que sala da casa está esta cadeira?".
- `grupo.querySelector("[data-nada]")`: procura **nesta parte** a opção marcada com `data-nada` ("Não tenho", "Não tomo" ou "Nenhuma"). Se a parte não tiver uma (Idade, Sangue ou Contato), `nada` fica **vazio** (`null`).

```js
  if (nada && (mexido.checked || mexido.type === "text")) {
```
- `if` é "**se**". `&&` é "**e**". `||` é "**ou**".
- Lendo em português: "**se** esta parte tem a opção 'nada' **e** (a pessoa **marcou** algo **ou** está **escrevendo**)".
- `mexido.checked` é verdadeiro quando a opção acabou de ser **marcada**. Quando a pessoa **desmarca** algo, não precisamos fazer nada, então essa parte é pulada.

```js
    if (mexido === nada) {
      grupo.querySelectorAll("input").forEach(function (campo) {
        if (campo === nada) return;
        if (campo.type === "checkbox") campo.checked = false;
        else campo.value = "";
      });
```
- `mexido === nada`: "a pessoa tocou **justamente** no 'Não tenho'?".
- Se sim, passamos por **cada** campo da parte (`forEach`):
  - `if (campo === nada) return;`: se for o próprio "Não tenho", **pula** (o `return` aqui quer dizer "este não, vai para o próximo").
  - Se for uma opção de marcar (`checkbox`), **desmarca**: `campo.checked = false` (`false` = falso, desligado).
  - `else` é "**senão**". Se não for de marcar, é um campo de escrever, então **apaga** o texto: `campo.value = ""` (aspas vazias = nada escrito).

```js
    } else if (mexido.type === "checkbox" || mexido.value !== "") {
      nada.checked = false;
    }
```
- `else if` é "**senão, se**". Ou seja: a pessoa **não** tocou no "Não tenho", mas marcou outra opção **ou** escreveu algo (`!==` é "**diferente de**", então `mexido.value !== ""` quer dizer "o texto não está vazio").
- Então **desmarca o "Não tenho"**.
- Por que conferir se o texto não está vazio? Se a pessoa **apagar** tudo o que escreveu, não faz sentido mexer no "Não tenho".

```js
  contarPartes();
}
```
- No fim, **sempre** recontamos as partes, para a barra ficar certa.

```js
function contarPartes() {
  var feitas = 0;
  grupos.forEach(function (grupo) {
    var temMarcado = grupo.querySelector("input:checked");
    var temEscrito = Array.prototype.some.call(
      grupo.querySelectorAll("input[type=text], input[type=tel]"),
      function (campo) { return campo.value.trim() !== ""; }
    );
    if (temMarcado || temEscrito) feitas = feitas + 1;
  });
```
- `var feitas = 0;`: um **placar** que começa no zero.
- Para cada uma das 6 partes:
  - `temMarcado`: procura alguma opção marcada (`input:checked`). Se achar, tem algo. Se não, fica vazio.
  - `temEscrito`: olha os campos de escrever (texto e telefone) e pergunta: **algum** (`some`) tem texto? O `.trim()` tira os espaços das pontas. Assim, quem só apertou a barra de espaço não conta como "escreveu".
  - `Array.prototype.some.call(...)` parece complicado, mas é só um jeito de usar o `some` ("algum?") numa lista que o navegador entrega. Essa lista não vem com o `some` pronto, então pegamos ele "emprestado".
  - `if (temMarcado || temEscrito) feitas = feitas + 1;`: se tem algo marcado **ou** escrito, o placar ganha **mais um**.

```js
  textoProgresso.textContent = feitas + " de " + grupos.length + " partes";
  progresso.style.setProperty("--feito", (feitas / grupos.length) * 100 + "%");
}
```
- `textContent`: troca o texto. O `+` aqui **junta** pedaços: `2` + `" de "` + `6` + `" partes"` vira "2 de 6 partes". `grupos.length` é o **tamanho** da lista, 6.
- A segunda linha calcula a porcentagem: `2 / 6 * 100` dá cerca de `33`, e com `"%"` vira `"33.33%"`. Ela coloca esse valor na variável `--feito`, que o CSS usa como **largura da parte verde** da barra. É a mesma "camiseta de uniforme" (variável CSS) da conversa, só que agora quem escreve o número é o JavaScript.

```js
ficha.addEventListener("change", aoMudar);
ficha.addEventListener("input", aoMudar);
```
- `addEventListener` é "**fique escutando**". Colocamos **um ouvido só** na ficha inteira, e não um em cada opção. Quando qualquer coisa lá dentro muda, o aviso "sobe" até a ficha e ela chama a `aoMudar`. É como **um porteiro no prédio** em vez de um em cada apartamento.
- `"change"`: avisa quando uma opção é marcada ou desmarcada.
- `"input"`: avisa **a cada letra** digitada. Por isso, ao escrever "Látex" no "Outra", o "Não tenho" se desmarca na hora.

**O caminho:** a pessoa toca em "Não tenho" → o navegador avisa a ficha (`change`) → a ficha chama a `aoMudar` → ela descobre quem foi mexido e em que parte → vê que foi o "nada" → desmarca as outras e limpa o texto → chama a `contarPartes` → o placar conta as partes preenchidas → troca o texto e a largura da barra → o CSS desenha a barra e pinta o ícone de verde.

### O que aprendi (e os erros no caminho)
- **A tela do mapa escorregava para o lado.** Os filtros estão num `fieldset`, a caixa que agrupa opções de formulário. O navegador **não deixa um `fieldset` ficar mais estreito que o que tem dentro**. Então a linha das 4 pílulas esticou a página inteira. Resolvi com `min-width: 0`. Conferi depois: a página fica com a largura exata da tela (390px e 320px).
- A barra grudada da ficha estava meio transparente, e o cartão que passava por baixo aparecia através dela. Deixei o fundo sólido, com uma linha fininha embaixo.
- Em vez de copiar as animações do mapa para o app, **mudei de lugar** para o `base.css`, que o site e o app usam. Se um dia eu mudar o radar, muda nos dois.
- Testei tudo com uma ferramenta que clica como uma pessoa:
  - Os 4 filtros mostram só as unidades certas.
  - Marcar Dipirona e Penicilina e depois "Não tenho" desmarca as duas.
  - Escrever "Látex" desmarca o "Não tenho".
  - Marcar "Não tenho" de novo apaga o "Látex".
  - A contagem chegou a "4 de 6" depois de preencher Idade, Sangue, Alergias e Contato.
  - Nenhum erro de JavaScript.

### ⚠️ Atenção
- A ficha diz **"Fica salva só no seu celular"**, mas ainda **não salva nada**: o "Salvar ficha" só volta para o início, e o "Apagar ficha" não faz nada. Preciso fazer o salvamento (com `localStorage`) ou mudar esse texto antes da entrega.

---

## 16/12/2026 — Ficha de saúde mais completa (pedido meu)

### Por que mudei
Eu achei as perguntas da ficha **vagas demais**. "Toma remédio de pressão" não diz **qual** remédio nem **quanto**, e é isso que o profissional precisa saber. E a idade era só "criança, adulto ou idoso". Eu quero a **idade de verdade** no resumo que vai ser gerado.

**Correção de rumo que aprendi:** o app **não faz diagnóstico**, quem faz é o médico. A ficha entrega a **história de saúde** já organizada, para o profissional não precisar perguntar tudo de novo. (No jeito SOAP de anotar, é a parte do que a pessoa conta.)

### Onde mudou
- `app.html`: a ficha foi refeita e passou de 6 para **9 partes**.
- `js/ficha.js`: conta também o campo de número e a lista de escolher, e ganhou o botão "+ Adicionar outro remédio".
- `css/app.css`: estilos da idade com "anos", dos dois campos lado a lado, da linha de remédio e do botão de adicionar.

### As 9 partes (escolhas minhas)
1. **Idade:** um campo de número com "anos" do lado. **Decidido por mim:** digitar a idade, e não a data de nascimento, porque é mais simples. (A data de nascimento ficaria sempre certa sozinha, mas precisaria de conta no JavaScript.) Para bebê com menos de 1 ano, escreve 0.
2. **Tipo de sangue:** igual.
3. **Alergias:** mais opções (AAS, Látex, Picada de inseto...) e a pergunta nova **"O que acontece quando tem a alergia?"** (coceira, inchaço, falta de ar, desmaio). A reação mostra se a alergia é **grave**: falta de ar é muito mais séria que coceira.
4. **Remédios:** **nome + dose + quantas vezes** (ex.: Losartana, 50 mg, 1x ao dia) e o botão **"+ Adicionar outro remédio"**. Tem a dica "olhe na caixa do remédio".
5. **Doenças:** a lista ficou maior (AVC, rins, epilepsia, câncer...) e ganhou o campo "Outra".
6. **Cirurgias e internações** (nova, escolha minha): internação no último ano, marcapasso, prótese ou pino, e cirurgias com o ano.
7. **Vacinas** (nova, ideia minha): "Suas vacinas estão em dia?" e "Quais você já tomou?" (tétano, gripe, COVID-19, hepatite B, febre amarela). O **tétano** importa muito num corte ou numa mordida. Tem a dica de olhar na caderneta ou no app **Meu SUS Digital**.
8. **Ajuda no atendimento** (nova, escolha minha): Libras, pouca visão, cadeira de rodas, não sabe ler, autismo, acompanhante. Assim a unidade já se prepara.
9. **Contato de emergência:** agora com **parentesco** (Nome e Parentesco lado a lado, Telefone na linha inteira).

### Como funciona (JavaScript) — o que mudou no `ficha.js`

**1. Uma lista com os tipos de campo**
```js
var CAMPOS = "input[type=text], input[type=tel], input[type=number], select";
```
- É uma "etiqueta" guardada numa caixinha com nome em MAIÚSCULAS. As maiúsculas são um costume para dizer "isto não muda".
- Ela lista **todos os tipos de campo onde a pessoa escreve ou escolhe**: texto, telefone, **número** (a idade) e **`select`** (a lista "Quantas vezes"). As vírgulas querem dizer "**ou**".
- Antes, a contagem só olhava texto e telefone. Sem o `number`, escrever a idade **não contava**.

**2. A condição do "Não tenho" ficou mais geral**
```js
if (nada && (mexido.checked || mexido.type !== "checkbox")) {
```
- Antes era `mexido.type === "text"` ("é um campo de texto?"). Agora é `mexido.type !== "checkbox"` ("**não** é uma opção de marcar?").
- Assim vale para **qualquer** campo de escrever ou escolher. Escolher "2x ao dia" na lista também desmarca o "Não tomo remédio".
- E ao marcar "Não tomo", a limpeza agora também apaga as listas: `grupo.querySelectorAll("input, select")`.

**3. O botão "+ Adicionar outro remédio"**
```js
botaoMais.addEventListener("click", function () {
  var nova = listaRemedios.firstElementChild.cloneNode(true);
  nova.querySelectorAll("input, select").forEach(function (campo) {
    campo.value = "";
  });
  listaRemedios.append(nova);
  nova.querySelector("input").focus();
});
```
- `addEventListener("click", ...)`: "quando **clicarem** no botão, faça isto".
- `listaRemedios.firstElementChild`: o **primeiro filho** da lista, ou seja, a primeira linha de remédio (Nome, Dose, Quantas vezes).
- `.cloneNode(true)`: faz uma **cópia** dessa linha. O `true` quer dizer "copie **tudo que tem dentro** também" (os campos e os textos). É como tirar uma **xerox** de uma ficha em branco.
- Só que a xerox copia também o que já estava escrito (por exemplo, "Losartana"). Por isso passamos por cada campo da cópia e apagamos: `campo.value = ""`.
- `listaRemedios.append(nova)`: cola a cópia **no fim** da lista.
- `nova.querySelector("input").focus()`: coloca o **cursor** no primeiro campo da linha nova (o nome do remédio). A pessoa já pode digitar, sem precisar tocar no campo.

**O caminho:** a pessoa toca em "+ Adicionar outro remédio" → o navegador avisa o botão (`click`) → ele tira uma "xerox" da primeira linha → apaga o que veio escrito → cola no fim da lista → põe o cursor no nome → o CSS faz a linha nova entrar com animação e com uma linha tracejada separando.

### O que aprendi (e os erros no caminho)
- **Rótulo em volta do campo, em vez de `for` e `id`:** antes, cada campo tinha um `id` (por exemplo, `id="remedio-nome"`) e o rótulo apontava para ele. Mas, na hora de copiar a linha do remédio, ficariam **dois campos com o mesmo `id`**, e o `id` tem que ser único, como um CPF. Então o `<label>` passou a **abraçar** o campo. Assim ele não precisa de `id`, e a cópia funciona.
- **O telefone saiu cortado:** com Parentesco e Telefone lado a lado, o exemplo "(00) 00000-0000" não cabia e aparecia "(00) 00000-00". Troquei: Nome e Parentesco lado a lado, Telefone na linha inteira.
- **Achei que os ícones não ficavam verdes**, mas era a foto tirada no meio da troca de cor (que leva 0,25s). Medi a cor de verdade: o ícone começa bege e, assim que a idade é escrita, fica verde. **Antes de mexer, confiro.**
- **Testes:**
  - Idade 68 conta 1 parte.
  - Escrever um remédio desmarca o "Não tomo remédio", e marcar "Não tomo" de novo apaga os remédios das duas linhas.
  - O botão cria uma linha nova vazia, com o cursor nela.
  - A contagem ficou certa (6 de 8 antes das vacinas; com as vacinas, são 9 partes).
  - A página não escorrega para o lado, nem com 320px.
  - Nenhum erro de JavaScript.

---

## 16/12/2026 — Vacinas: campo para "outra" (pedido meu)

### Onde mudou
- `app.html`: na parte **Vacinas** da ficha, depois das opções.

### O que mudou
Entrou a pergunta **"Tomou outra que não está aqui? Qual?"**, com um campo de escrever (exemplo: "pneumonia, 2023"). Assim, quem tomou uma vacina fora da lista (pneumonia, HPV, sarampo...) também consegue registrar.

### Como funciona
- É um `<label class="ficha__campo">` com um `<input type="text">` dentro, igual ao "Outra" das alergias e das doenças. Usei o mesmo estilo, então não precisou de CSS novo.
- **Também não precisei mexer no JavaScript.** A contagem já olha todos os campos de texto da parte (por causa da lista `CAMPOS`). Escrever ali conta a parte Vacinas como preenchida e deixa o ícone verde. É a vantagem de ter feito o código **geral**, e não um para cada campo.

### O que aprendi
- Testei escrevendo "pneumonia, 2023": a barra foi para "1 de 9 partes".

---

## 16/12/2026 — Ficha: "Motivo da consulta" (pedido meu)

### Onde mudou
- `app.html`: uma parte nova na ficha, **entre "Ajuda no atendimento" e "Contato de emergência"**. A ficha agora tem **10 partes**.
- `js/ficha.js`: a lista `CAMPOS` ganhou o `textarea`.
- `css/app.css`: o `textarea` ganhou o mesmo estilo dos outros campos, e o ícone fica verde quando ele é preenchido.

### O que mudou
- A pergunta **"Qual o motivo da sua consulta?"**, com um campo **de várias linhas** (`<textarea>`) e a dica "Conte o que sente, desde quando e se está piorando".
- É **opcional**: a pessoa não é obrigada a contar. No começo, o texto dizia "(se quiser contar)", mas **eu decidi tirar** e deixar só a pergunta, mais limpa.

### Como funciona
- `<textarea>` é um campo de escrever **com várias linhas**. O `<input>` só tem uma. O `rows="3"` faz ele começar com a altura de 3 linhas.
- `resize: vertical` deixa a pessoa **puxar o cantinho** para deixar o campo mais alto, mas não mais largo (senão ele sairia da tela).
- **No JavaScript, mudou uma palavra só:** coloquei `textarea` na lista `CAMPOS`. Como a contagem olha todos os campos dessa lista, o motivo passou a contar sozinho. A vantagem do código geral apareceu de novo.

### Minha ideia do caminho completo (e um cuidado que aprendi)
Eu pensei assim: com o motivo, o app saberia se é melhor ser atendido em casa ou na UBS, e no fim geraria um PDF com o lugar certo.

**Cuidado:** quem **decide o lugar** deve ser a **conversa com a Annie**, e **não o texto livre do motivo**.
- A Annie faz perguntas **fechadas** ("tem dor forte no peito?"), e cada resposta tem uma regra clara. Isso é seguro.
- Um texto livre, como "dor de cabeça há 3 dias", o app **não consegue entender com segurança**. Ler errado numa emergência é perigoso.
- Então: o **motivo vai para o profissional ler**, no resumo. O **lugar vem das respostas da Annie**.
- **Meio-termo para depois:** o motivo pode **começar a conversa**. A pessoa escolhe "dor de cabeça" num botão, e a Annie já faz as perguntas certas sobre isso.

O caminho:
```
Ficha (uma vez) + Motivo (opcional)
        ↓
Conversa com a Annie (perguntas com regras)
        ↓
Resultado: "Vá à UBS Jardim das Flores"
        ↓
PDF com QR Code na tela → imprimir ou mandar no WhatsApp
(só o lugar indicado + o motivo + a ficha)
```

### O que aprendi (e os erros no caminho)
- **Meu script não achou o trecho do HTML.** O `app.html` tinha sido **reformatado**: as linhas foram quebradas em várias, provavelmente pelo formatador do VS Code ao salvar. O texto que eu procurava estava igual, mas com outras quebras de linha. Olhei o arquivo de novo e fiz a mudança no formato novo. **O script parou antes de gravar qualquer coisa**, então nada quebrou.
- Testei: a ficha mostra "0 de 10 partes", e escrever o motivo vira "1 de 10" e deixa o ícone verde. Nenhum erro.

---

## 16/12/2026 — "Gerar resumo" virou PDF com QR Code (pedido meu)

### Onde mudou
- `app.html`:
  - Na tela de resultado, o botão "Gerar resumo para a unidade" agora leva para a **tela nova `#resumo`**.
  - A tela nova `#resumo` entrou no fim, antes do `</main>`.
  - No `<head>`, entraram 3 scripts: as duas bibliotecas e o `resumo.js`.
  - O campo do motivo ganhou `maxlength="300"` (no máximo 300 letras), para o QR Code não ficar grande demais.
- `js/resumo.js`: **arquivo novo**, com todo o resumo.
- `js/vendor/qrcode.js` e `js/vendor/jspdf.umd.min.js`: **bibliotecas grátis** (licença MIT) copiadas para dentro do projeto.
- `css/app.css`: estilos da tela do resumo.

### O que mudou
1. Na tela de resultado, "Gerar resumo para a unidade" abre a tela **Resumo para a unidade**, com:
   - um cartão com o **lugar indicado agora** (ex.: "Procure a UBS · UBS Jardim das Flores · 800 m"), na cor do lugar;
   - o **QR Code** com o resumo inteiro dentro, e a dica "Na recepção, mostre este código";
   - o botão **Compartilhar PDF**: no celular, abre o menu de compartilhar (WhatsApp, e-mail...) já com o arquivo PDF;
   - o botão **Baixar PDF**: salva o arquivo, que dá para imprimir;
   - "Ver o que vai no resumo": abre a lista de tudo o que está no resumo;
   - o aviso "Nada é enviado pela internet: o PDF e o QR Code são feitos aqui, no seu celular". **É verdade**: tudo é feito no próprio aparelho.
2. Se a ficha estiver vazia, aparece um aviso com o link "Preencher minha ficha".
3. **O PDF** (folha A4) tem: o nome Souin e a data, a caixa colorida com o lugar indicado, o QR Code de 6 cm, e depois o motivo da consulta e a ficha, uma parte embaixo da outra. No rodapé: "Este resumo não é diagnóstico: quem avalia é sempre o profissional de saúde".
4. Como eu decidi: o PDF mostra **só o lugar indicado para aquele momento**, e não a lista de todos os lugares.

### Por que usei bibliotecas (e por que copiei para dentro do projeto)
- **Fazer um PDF ou um QR Code do zero é muito difícil.** O QR Code tem matemática de "correção de erros", que deixa ele ser lido mesmo se uma parte estiver suja ou amassada. Por isso usei duas bibliotecas prontas e grátis:
  - **jsPDF**: monta o arquivo PDF no próprio navegador.
  - **qrcode-generator**: transforma o texto nos quadradinhos do QR.
- Eu **copiei as duas para dentro do projeto** (`js/vendor/`, onde "vendor" quer dizer "de fora"), em vez de carregar da internet. Assim, o app funciona **sem sinal**, o que vai ser importante quando virar app instalável (PWA).

### Como funciona (JavaScript) — `js/resumo.js`, parte por parte
O arquivo tem 6 partes. Imagine uma **cozinha**: primeiro a gente junta os ingredientes (lê a ficha), depois prepara dois pratos (o QR Code e o PDF) e, no fim, entrega (os botões).

#### Parte 0 — Os formulários não recarregam mais a página
```js
document.querySelectorAll('form[action^="#"]').forEach(function (formulario) {
  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();
    location.hash = formulario.getAttribute("action");
  });
});
```
- **O problema que descobri:** "Salvar ficha" **enviava** o formulário. Enviar um formulário faz o navegador **abrir a página de novo**, e tudo o que a pessoa preencheu **sumia**. O resumo sairia sempre vazio!
- `form[action^="#"]`: "os formulários cujo `action` **começa com** `#`". O `^=` quer dizer "começa com". Pega o da ficha e o do nome.
- `addEventListener("submit", ...)`: "quando o formulário for **enviado**...".
- `evento.preventDefault()`: "**não faça** o que você faria normalmente". É como segurar a porta para ela não bater: o envio (e a página nova) não acontece.
- `location.hash = ...`: em vez disso, só **troca a tela** para o `#inicio`. A página continua a mesma, então a ficha continua preenchida.

#### Parte 1 — Ler o que a pessoa preencheu (juntar os ingredientes)
Quatro "ajudantes" pequenos, que são usados várias vezes:

```js
function marcados(nome) {
  var campos = document.querySelectorAll('.ficha input[name="' + nome + '"]:checked');
  return Array.prototype.map.call(campos, function (campo) {
    return campo.value;
  });
}
```
- Recebe o **nome** de um grupo de opções (ex.: `"alergia"`) e devolve **a lista do que está marcado** (ex.: `["Dipirona", "AAS"]`).
- `'.ficha input[name="' + nome + '"]:checked'`: monta a busca juntando pedaços. Com `nome = "alergia"`, vira `.ficha input[name="alergia"]:checked` ("as opções da ficha chamadas alergia **que estão marcadas**").
- `map` ("transformar cada um"): pega cada opção marcada e **troca pelo texto dela** (`campo.value`). É como trocar cada ficha de papel pelo nome escrito nela.
- O `Array.prototype.map.call` é o mesmo truque do "pegar emprestado" que usei com o `some` no `ficha.js`.

```js
function escrito(nome) {
  var campo = document.querySelector('.ficha [name="' + nome + '"]');
  return campo ? campo.value.trim() : "";
}
```
- Devolve **o que está escrito** num campo (ex.: `escrito("motivo")`).
- `campo ? A : B` é um "**se** curtinho": "se o campo existe, devolve A; **senão**, devolve B". Aqui: se achou, devolve o texto sem espaços nas pontas (`trim`). Se não achou, devolve vazio (`""`). É uma proteção contra erro.

```js
function juntar(pedacos, separador) {
  return pedacos
    .filter(function (pedaco) { return pedaco !== ""; })
    .join(separador || ", ");
}
```
- Junta vários pedaços num texto só, **pulando os vazios**.
- `filter` ("filtrar") deixa passar só os pedaços que **não** são vazios. É como uma **peneira**.
- `join` ("unir") cola os pedaços com o separador no meio. `["Dipirona", "AAS"]` vira `"Dipirona, AAS"`.
- `separador || ", "`: "use o separador que mandaram **ou**, se não mandaram nenhum, use vírgula". O `||` aqui funciona como "**se não tiver, use este**".
- Sem a peneira, sairia `"Dipirona, , AAS"`, com uma vírgula sobrando.

Depois vêm os leitores de cada parte mais complicada:
- `lerRemedios()`: se "Não tomo remédio" está marcado, devolve "Não toma remédio". Senão, passa por **cada linha de remédio** (`.remedio`), pula as linhas sem nome (`if (nome === "") return;`) e monta "Losartana 50 mg, 1x ao dia". No fim, junta todos com `"; "`.
- `lerAlergias()`: junta as alergias marcadas com o "Outra" (`.concat(...)` quer dizer "**grudar** mais itens no fim da lista"). Se tiver reação, acrescenta "reação: Falta de ar".
- `lerContato()`: monta "Ana (filha) · (11) 98888-7777".
- `lerLugar()`: olha a **tela de resultado** para saber o lugar.
  - `["casa", "ubs", "upa", "emergencia"].find(...)`: `find` ("achar") passa pela lista e **para no primeiro** que combina, ou seja, o nível que o cartão do resultado tem na classe (`resultado--ubs`).
  - Depois procura no **mapa** a primeira unidade daquele tipo (`#mapa .unidade--ubs`) e pega o nome (`b`) e o texto pequeno (`small`).
  - A lista `TIPO_NO_MAPA` é um "**dicionário**": diz que "emergencia" no resultado se chama "hospital" no mapa.

```js
function lerTudo() {
  ...
  return {
    data: new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }),
    lugar: lerLugar(),
    itens: comeco.concat(ficha).filter(preenchido),
    fichaVazia: ficha.filter(preenchido).length === 0
  };
}
```
- Junta tudo numa "**caixa com gavetas**" (um objeto, entre `{ }`). Cada gaveta tem um nome:
  - `data`: a data e a hora de agora. `new Date()` é "agora", e `toLocaleString("pt-BR", ...)` escreve do jeito brasileiro: "16/12/2026, 21:33".
  - `lugar`: o que o `lerLugar()` achou.
  - `itens`: uma lista de pares **[título, resposta]**, como `["Idade", "68 anos"]`. Primeiro o nome e o motivo (`comeco`), depois a ficha. O `filter(preenchido)` **tira os vazios**: o que a pessoa não respondeu nem aparece.
  - `fichaVazia`: verdadeiro se **nenhuma** parte da ficha foi respondida (o tamanho da lista filtrada, `length`, é igual a zero). Serve para mostrar o aviso "Sua ficha está vazia".

#### Parte 2 — O QR Code (primeiro prato)
```js
qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
```
- Configura a biblioteca para **aceitar acentos**. UTF-8 é o "alfabeto" do computador que tem ç, ã, é... Sem isso, "saúde" sairia errado no QR.

- `textoDoQR(dados)`: monta o texto que vai **dentro** do QR, uma informação por linha (`"\n"` quer dizer "pula linha"). Começa com "SOUIN - Resumo para a unidade", a data e o lugar. Depois, cada item vira "Idade: 68 anos". No fim vem "Não é diagnóstico...".

```js
function criarQR(texto) {
  var qr = qrcode(0, "M");
  qr.addData(texto);
  qr.make();
  return qr;
}
```
- `qrcode(0, "M")`: chama a biblioteca. O `0` quer dizer "**escolha o tamanho sozinha**, conforme o texto". O `"M"` é o nível de "correção de erros" **médio**: o QR ainda lê com cerca de 15% dele estragado.
- `addData(texto)`: coloca o texto dentro.
- `make()`: **calcula** os quadradinhos.
- `return qr`: devolve o QR pronto.

#### Parte 3 — A tela do resumo
- `montarResumo()`:
  1. Lê tudo (`lerTudo()`) e cria o QR.
  2. Guarda os dois em `atual`, para os botões do PDF usarem depois.
  3. Pinta o cartão com a cor do lugar: `style.setProperty("--cor", "var(--ubs)")`. É a "camiseta de uniforme" (variável CSS) de novo.
  4. Escreve o lugar e a unidade com `textContent`.
  5. Desenha o QR na tela: `qr.createSvgTag(...)` cria o QR como **desenho SVG** (nítido em qualquer tamanho). O `innerHTML` coloca esse desenho na caixa. (Aqui pode usar `innerHTML` porque o desenho vem da biblioteca, e não do que a pessoa digitou.)
  6. Mostra ou esconde o aviso da ficha vazia: `.hidden = !dados.fichaVazia` ("esconder = **não** está vazia").
  7. Monta a lista "Ver o que vai no resumo": para cada item, cria um `dt` (o título) e um `dd` (a resposta), com `textContent`. Uso `textContent`, e não `innerHTML`, porque aqui o texto **é o que a pessoa digitou**. Assim, mesmo se alguém escrever um código no campo, ele aparece só como texto e não roda.
- `aoTrocarTela()`: se a tela aberta é `#resumo`, monta o resumo. Ela roda quando a tela troca (`hashchange`) e uma vez quando o app abre. Assim, o resumo é montado **na hora**, sempre com a ficha mais nova.

#### Parte 4 — O PDF (segundo prato)
- `paraPDF(texto)`: a fonte do PDF não tem alguns símbolos.
  - `.replace(/−/g, "-")` troca o "−" (sinal de menos do "A−") por um tracinho comum. O `/ /g` é um "**procurar**" e o `g` quer dizer "**todos**", não só o primeiro.
  - `.replace(/[^\x00-\xFF]/g, "")` **apaga** qualquer símbolo fora da tabela da fonte (como emojis). O `[^ ]` quer dizer "**o que não está** nesta lista".
- `desenharQR(doc, qr, x, y, tamanho)`: desenha o QR no PDF **quadradinho por quadradinho**.
  - `qr.getModuleCount()`: quantos quadradinhos o QR tem de cada lado (no teste, 97).
  - `lado = tamanho / quantos`: o tamanho de cada quadradinho em milímetros.
  - Dois `for` (um dentro do outro) passam por **cada linha** e, em cada linha, por **cada coluna**. É como ler uma página: linha por linha, letra por letra.
    - `for (var linha = 0; linha < quantos; linha++)` quer dizer: "comece a linha no 0; enquanto for menor que o total, faça; depois some 1 (`++`)".
  - `if (qr.isDark(linha, coluna))`: "este quadradinho é **preto**?". Se sim, `doc.rect(...)` pinta um quadrado.
  - O `+ 0.05` deixa cada quadrado um fio maior, para não aparecer uma linha branca entre eles.
- `criarPDF(dados, qr)`: monta a folha.
  - `new jspdf.jsPDF({ unit: "mm", format: "a4" })`: uma **folha A4 em branco**, medida em **milímetros**. Tudo depois é "escreva tal coisa a tantos milímetros da esquerda e de cima" (`x` e `y`), como num papel quadriculado.
  - `doc.setFont`, `setFontSize` e `setTextColor` escolhem a letra, o tamanho e a cor. `doc.text("Souin", x, 22)` escreve.
  - `doc.roundedRect(...)` desenha a caixa colorida de cantos redondos. O `"F"` quer dizer "**preenchida**" (fill).
  - `doc.splitTextToSize(texto, largura)` **quebra um texto comprido em linhas** que cabem na largura.
  - As respostas vão uma embaixo da outra. A variável `y` é o "**cursor**": depois de cada resposta, ela desce (`y = y + ...`).
  - `if (y + ... > 275) { doc.addPage(); y = 22; }`: se não couber até 275 mm (a folha tem 297), **vira a página** e volta o cursor para o alto.
  - No fim, uma linha cinza e o texto do rodapé.

#### Parte 5 — Os botões (entregar)
```js
tela.querySelector('[data-acao="baixar"]').addEventListener("click", function () {
  criarPDF(atual.dados, atual.qr).save(NOME_DO_ARQUIVO);
});
```
- "Quando clicar em **Baixar PDF**: cria o PDF e **salva** como `resumo-souin.pdf`".

```js
var arquivo = new File([pdf.output("blob")], NOME_DO_ARQUIVO, { type: "application/pdf" });
if (navigator.canShare && navigator.canShare({ files: [arquivo] })) {
  navigator.share({ files: [arquivo], title: "Resumo para a unidade" }).catch(function () {});
} else {
  pdf.save(NOME_DO_ARQUIVO);
}
```
- `pdf.output("blob")`: transforma o PDF num "**pacote de dados**" (blob). `new File(...)` embrulha esse pacote como um **arquivo** com nome e tipo (`application/pdf` = "é um PDF").
- `navigator` é o "**navegador**". `navigator.canShare(...)` pergunta: "você **consegue** compartilhar este arquivo?".
- Se consegue, `navigator.share(...)` abre o **menu de compartilhar do celular** (WhatsApp, e-mail, Drive...). É o mesmo menu de quando você compartilha uma foto.
- `.catch(function () {})`: se a pessoa **fechar** o menu sem escolher, o navegador avisa como se fosse um erro. O `catch` ("pegar") **segura esse aviso** e não faz nada, porque não é problema.
- `else`: onde não dá para compartilhar arquivo, **baixa** o PDF.

**O caminho completo:** a pessoa preenche a ficha → toca em "Salvar ficha" (a página **não** recarrega e a ficha continua lá) → conversa com a Annie → no resultado, toca em "Gerar resumo" → a tela troca para `#resumo` → o `aoTrocarTela` chama o `montarResumo` → ele lê tudo, monta o QR e mostra na tela → a pessoa toca em "Compartilhar PDF" → o `criarPDF` monta a folha → o celular abre o menu → ela escolhe o WhatsApp.

### O que aprendi (e os erros no caminho)
- **"Salvar ficha" apagava a ficha!** Enviar o formulário recarregava a página. Eu só descobri porque fui usar os dados no resumo. Corrigi na Parte 0 com `preventDefault`. Testei: depois de salvar, a idade "68" continuou no campo.
- **O "Compartilhar" no computador não baixou o PDF no teste.** Achei que fosse erro, mas o **Edge no Windows tem menu de compartilhar de verdade**, então ele abriu esse menu, como deveria. Conferi perguntando ao navegador (`canShare` respondeu "sim").
- **O QR Code foi testado de verdade:** instalei um leitor de QR só para o teste (fora do projeto) e li o QR da tela com a ficha toda preenchida (632 letras, com acentos). O texto lido foi **igualzinho** ao esperado, com todos os acentos. Ele continua legível reduzido até 150 pixels, mas não com 120 (pequeno demais). Por isso deixei o QR do PDF **maior, com 6 cm**: no papel impresso, ler é mais difícil.
- **O "−" do tipo de sangue** (A−, B−) não existe na fonte do PDF e sairia como um símbolo estranho. O `paraPDF` troca por "-".
- **Por que o limite de 300 letras no motivo:** quanto mais texto, mais quadradinhos o QR tem e mais difícil fica de ler.

### ⚠️ Atenção (coisas que ainda faltam)
- **A conversa ainda é de mentirinha:** os dois botões de resposta ("Sim, tem alguma dessas" e "Não, nenhuma dessas") levam para o **mesmo** resultado, "Procure a UBS". Mas **"Sim" deveria levar para a EMERGÊNCIA (192)**. Isso precisa ser arrumado antes da entrega, porque é a parte mais importante do app.
- **A ficha some se o app for fechado**, porque ainda não salva no celular (`localStorage`). Então o resumo só tem a ficha se a pessoa preencheu **nesta mesma vez** que abriu o app. E o texto "Fica salva só no seu celular" continua não sendo verdade.
- As respostas da conversa com a Annie ainda **não entram** no resumo (a conversa ainda é só um exemplo).

---

## 16/12/2026 — Queixas e anamnese automática (ideia minha)

### Por que mudei
Quem está fazendo a ficha **está precisando de atendimento**, então não vai ter tempo nem paciência para escrever. **Ideia minha:** a pessoa **só marca**, e o **app escreve a anamnese por ela**, com sentido, do jeito que o profissional está acostumado a ler: "Paciente tal, idade tal, tipo sanguíneo tal, procura a unidade com queixa tal...".

### Onde mudou
- `app.html`:
  - A primeira parte da ficha virou **"Sobre você"**: Nome + Idade.
  - **Depois do Tipo de sangue**, entrou a parte nova **"Queixas"**.
  - A parte **"Motivo da consulta"** (de escrever) **saiu**.
  - Cada opção ganhou uma **"frase de anamnese"** escondida (`data-frase`).
  - Na tela do resumo, a lista "Ver o que vai no resumo" virou o **cartão "Anamnese"**.
- `js/resumo.js`: a leitura da ficha foi refeita, para **escrever a anamnese**.
- `css/app.css`: o aviso vermelho das queixas e o cartão da anamnese.
- **Feito por mim:** no editor, mudei o título "Doenças" para **"Comorbidades"**, que é o nome que os profissionais usam.

### A parte "Queixas"
- **O que está sentindo agora?** Para marcar, pode ser mais de uma: febre, dor de cabeça, dor de garganta, tosse, falta de ar, dor no peito, dor de barriga ou estômago, enjoo ou vômito, diarreia, dor ao urinar, dor nas costas, tontura, machucado ou corte, manchas ou coceira na pele. E um campo "Outra queixa", para quem quiser.
- **Desde quando?** Começou hoje / Há 1 ou 2 dias / Há 3 dias ou mais / Há semanas.
- **Como está a intensidade?** Leve / Moderada / Forte.
- **Está...** Melhorando / Igual / Piorando.
- **Segurança:** se a pessoa marcar **Dor no peito** ou **Falta de ar**, aparece um aviso vermelho: "Dor no peito ou falta de ar forte pode ser emergência. **Ligue 192 agora**". Isso é feito **só com CSS** (`:has`): "se a parte das queixas **tem** a opção 'Dor no peito' marcada, mostre o aviso".

### Exemplo da anamnese que o app escreve
> Paciente Maria da Silva, 68 anos, tipo sanguíneo O+. Procura a unidade com queixa de febre e cefaleia (dor de cabeça), com início há 3 dias ou mais, de intensidade moderada, com piora. Comorbidades: hipertensão arterial e diabetes. Histórico: cirurgia prévia (vesícula, 2019). Em uso de Losartana 50 mg, 1x ao dia. Alergia a dipirona (reação: falta de ar). Vacinação em dia; já tomou tétano (últimos 10 anos). Precisa de apoio para baixa visão no atendimento.

Com pouca coisa marcada, ela fica curta, mas continua com sentido:
> Paciente de 1 ano. Procura a unidade com queixa de diarreia. Nega comorbidades. Não faz uso de medicamentos. Nega alergias.

**Não usa inteligência artificial**: são **frases-modelo** (como um formulário de "preencha as lacunas"), e cada opção marcada entra numa lacuna. Por isso, o resultado é **previsível e seguro**: o app nunca "inventa" nada.

### Como funciona (HTML) — a "frase de anamnese" de cada opção
```html
<input ... name="doenca" value="Pressão alta" data-frase="hipertensão arterial" />
```
- A pessoa vê **"Pressão alta"** (fácil de entender). A anamnese usa **"hipertensão arterial"** (o termo do profissional).
- `data-frase` é um "**bilhete escondido**" grudado na opção. Todo atributo que começa com `data-` é livre para a gente inventar e guardar o que quiser. A pessoa não vê, mas o JavaScript lê.
- É como a **etiqueta de preço** colada embaixo de um produto: quem olha a prateleira vê o produto, e o caixa lê a etiqueta.
- Exemplos: Dor de cabeça → "cefaleia (dor de cabeça)", Dor de barriga → "dor abdominal", Dor ao urinar → "disúria (dor ao urinar)", Há 3 dias ou mais → "com início há 3 dias ou mais", Surdez (Libras) → "intérprete de Libras".

### Como funciona (JavaScript) — o que mudou no `resumo.js`

**1. Ler a frase de cada opção marcada**
```js
function frasesMarcadas(nome) {
  var campos = document.querySelectorAll('.ficha input[name="' + nome + '"]:checked');
  return Array.prototype.map.call(campos, function (campo) {
    return campo.dataset.frase || campo.value.toLowerCase();
  });
}
```
- Procura as opções **marcadas** de um grupo (ex.: `"queixa"`).
- `campo.dataset.frase`: é assim que o JavaScript lê o `data-frase`. O `dataset` é a "**gaveta**" onde ficam todos os bilhetes `data-`.
- `|| campo.value.toLowerCase()`: "**se não tiver** bilhete, use o próprio texto da opção **em minúsculas**" (`toLowerCase` = "para letras pequenas"). Assim, "Febre" vira "febre", e eu não preciso escrever `data-frase` em tudo.

**2. Saber se marcou o "nada"**
```js
function marcouNada(nome) {
  return document.querySelector('.ficha input[name="' + nome + '"][data-nada]:checked') !== null;
}
```
- Procura, no grupo, a opção com `data-nada` **que está marcada**. `!== null` quer dizer "**achou alguma coisa**". Devolve verdadeiro ou falso.
- Serve para escrever "**Nega alergias.**" ou "**Nega comorbidades.**". Na anamnese, "nega" é como o profissional anota "a pessoa disse que não tem".

**3. Juntar do jeito que a gente fala**
```js
function emLista(lista) {
  lista = semVazios(lista);
  if (lista.length <= 1) return lista.join("");
  return lista.slice(0, -1).join(", ") + " e " + lista[lista.length - 1];
}
```
- Transforma `["febre", "tosse", "dor de garganta"]` em **"febre, tosse e dor de garganta"**, com "e" antes do último, como em português.
- `semVazios(lista)`: primeiro tira os vazios (a "peneira").
- `if (lista.length <= 1)`: se tem **só um** item (ou nenhum), devolve ele mesmo.
- `lista.slice(0, -1)`: `slice` é "**fatiar**". `(0, -1)` quer dizer "do primeiro até **antes do último**". Isso dá `["febre", "tosse"]`, que vira "febre, tosse" com o `join(", ")`.
- `lista[lista.length - 1]`: o **último** item. A lista tem 3 itens, mas a contagem começa do 0, então o último está na posição 2 (3 − 1).
- Junta tudo: "febre, tosse" + " e " + "dor de garganta".

**4. Uma frase para cada parte**
Cada parte da anamnese tem a sua "receita" (função), e cada uma **devolve uma frase ou nada** (`""`):
- `fraseIdentificacao()`: "Paciente Maria da Silva, 68 anos, tipo sanguíneo O+."
  - Se tem nome: "Paciente **Maria**, 68 anos...".
  - Se **não** tem nome, mas tem idade: "Paciente **de** 68 anos...".
  - Se só tem o sangue: "Tipo sanguíneo O+.". O `"T" + sangue.slice(1)` troca o "t" minúsculo do começo por "T" maiúsculo.
  - O nome vem do campo "Seu nome" da ficha **ou**, se estiver vazio, do nome que a pessoa disse para a Annie no começo (`#campo-nome`).
  - `idade === "1" ? " ano" : " anos"`: "1 **ano**", mas "68 **anos**".
- `fraseQueixas()`: "Procura a unidade com queixa de febre e cefaleia (dor de cabeça), com início há 3 dias ou mais, de intensidade moderada, com piora."
- `fraseDoencas()`: "Comorbidades: ..." ou "Nega comorbidades."
- `fraseHistorico()`: "Histórico: internação no último ano; cirurgia prévia (vesícula, 2019)."
- `fraseRemedios()`: "Em uso de Losartana 50 mg, 1x ao dia." ou "Não faz uso de medicamentos."
- `fraseAlergias()`: "Alergia a dipirona (reação: falta de ar)." ou "Nega alergias."
- `fraseVacinas()`: "Vacinação em dia; já tomou tétano (últimos 10 anos)."
- `fraseAjuda()`: "Precisa de intérprete de Libras no atendimento."

**5. Montar a anamnese inteira**
```js
function escreverAnamnese() {
  return semVazios([
    fraseIdentificacao(),
    fraseQueixas(),
    ...
    fraseAjuda()
  ]).join(" ");
}
```
- Chama as receitas **na ordem de uma anamnese de verdade**: quem é → o que sente → o que já tem → o que toma → alergias → vacinas → ajuda.
- `semVazios` tira as frases vazias (das partes que a pessoa não marcou) e `join(" ")` junta tudo com um espaço. Vira **um parágrafo**.

**O caminho:** a pessoa marca as opções na ficha → toca em "Gerar resumo" → o `montarResumo` chama o `escreverAnamnese` → cada receita lê suas opções marcadas e os bilhetes `data-frase` → monta a sua frase → as frases são juntadas num parágrafo → o parágrafo vai para a tela, para o QR Code e para o PDF.

### O que aprendi (e os erros no caminho)
Li a anamnese de teste **como um profissional leria** e achei 3 frases estranhas:
- "tipo sanguíneo **o+**": como o app deixa as frases em minúsculas, o O+ ficou "o+". Para o sangue, agora uso o **texto exato** da opção.
- "**Paciente 1 ano.**" (quando não tem nome) virou "**Paciente de 1 ano.**".
- "Histórico: cirurgia prévia: vesícula", com dois-pontos duplicado, virou "cirurgia prévia (vesícula, 2019)".

E mais dois erros:
- **O texto do PDF passava da margem** e ficava cortado ("cefaleia (do", "Alergi"). O programa media onde quebrar as linhas **com a letra pequena do título** e depois escrevia com a **letra maior** do texto. Agora ele mede **já com a letra certa**. Lição: **medir com a mesma régua que vai usar**.
- **Com a ficha vazia, o cartão da anamnese aparecia vazio**, mesmo com `hidden`. O CSS `display: grid` "ganhava" do `hidden`. Coloquei uma regra dizendo que, na tela do resumo, `[hidden]` **sempre** esconde.

**Testes:**
- O aviso do 192 aparece ao marcar "Dor no peito" e some ao desmarcar.
- A ficha completa conta "10 de 10 partes".
- O QR Code com a anamnese (739 letras) foi lido **igualzinho**, com acentos.
- O PDF ficou numa página, dentro das margens.
- Nenhum erro de JavaScript.

---

## 16/12/2026 — A ficha agora fica salva no celular (pedido meu)

### Por que mudei
A ficha **não salvava**: fechou o app, perdeu tudo. E a tela dizia "Fica salva só no seu celular", o que **não era verdade**. Eu já tinha decidido como fazer (está nas Próximas ideias): salvar **só no celular da pessoa**, com `localStorage`, sem login e sem senha.

### Onde mudou
- `js/ficha.js`: as partes novas "guardar no celular" e "recadinho, Salvar ficha e Apagar ficha".
- `app.html`: o "Apagar ficha" virou um **botão** de verdade, e entrou o **recadinho** que aparece e some.
- `css/app.css`: estilos do botão de apagar e do recadinho.

### O que mudou
- A ficha **salva sozinha** a cada coisa marcada ou escrita. Se a pessoa fechar o app sem querer, não perde nada.
- **"Salvar ficha"** mostra o recadinho **"Ficha salva neste celular ✓"** em cima do menu, que some depois de 2,5 segundos.
- Ao abrir o app de novo, **a ficha volta preenchida**, até com as linhas extras de remédio.
- **"Apagar ficha"** pergunta "Apagar toda a ficha deste celular?". Se a pessoa confirmar, apaga tudo e mostra "Ficha apagada".
- Agora a frase "Fica salva só no seu celular" **é verdade**. E o que eu queria para a apresentação também: "seus dados de saúde **nunca saem do seu celular**".

### Como funciona (JavaScript)

**O que é o `localStorage`:** uma **gavetinha** que cada navegador tem, em cada celular. Ela guarda **texto** e **não se apaga** quando o app fecha. Cada gaveta tem um nome (a "chave"), e a nossa se chama `"souin-ficha"`. Ninguém de fora consegue abrir: fica só naquele aparelho.

**1. Guardar**
```js
var CHAVE = "souin-ficha";

function salvar() {
  var respostas = Array.from(new FormData(ficha));
  try {
    localStorage.setItem(CHAVE, JSON.stringify(respostas));
  } catch (erro) {
  }
}
```
- `new FormData(ficha)`: o navegador **lê o formulário inteiro sozinho** e faz uma lista de tudo o que está preenchido. Ele usa o `name` de cada campo e só pega as opções **marcadas**. É como um fiscal que passa por todas as gavetas anotando o que tem dentro.
- `Array.from(...)`: transforma isso numa lista comum de pares **[nome, valor]**, por exemplo `[["nome", "Maria"], ["sangue", "O+"], ["queixa", "Febre"], ["queixa", "Tosse"]]`. Repare que "queixa" aparece duas vezes, porque duas foram marcadas.
- `JSON.stringify(...)`: a gaveta **só guarda texto**. O `JSON.stringify` "**empacota**" a lista num texto (JSON é um jeito padrão de escrever listas e caixas como texto). É como **dobrar uma roupa** para caber na gaveta.
- `localStorage.setItem(CHAVE, ...)`: **guarda** o texto na gaveta "souin-ficha". Se já tinha algo, substitui.
- `try { ... } catch (erro) { }`: "**tente** fazer isto; **se der erro**, não quebre o app". Em alguns casos o navegador não deixa guardar (celular sem espaço, aba anônima). Aí o app continua funcionando, só não guarda.
- O `salvar()` é chamado **no fim do `aoMudar`**, ou seja, **a cada mudança**.

**2. Colocar de volta (quando o app abre)**
```js
respostas = JSON.parse(localStorage.getItem(CHAVE)) || [];
```
- `localStorage.getItem(CHAVE)`: **pega** o texto da gaveta.
- `JSON.parse(...)`: "**desempacota**" o texto de volta numa lista. É **desdobrar a roupa**.
- `|| []`: se a gaveta estiver vazia (primeira vez), usa uma lista vazia (`[]`).
- Fica dentro de um `try/catch`, porque se o texto estiver estragado o `JSON.parse` dá erro.

```js
var quantosRemedios = respostas.filter(function (resposta) {
  return resposta[0] === "remedio-nome";
}).length;
for (var i = 1; i < quantosRemedios; i++) adicionarRemedio();
```
- **Antes** de preencher, conta quantos remédios foram guardados. `resposta[0]` é o **nome** do par (a posição 0) e `resposta[1]` é o **valor** (a posição 1).
- Se eram 2 remédios, a tela só tem 1 linha. O `for` começa do 1 e **cria as linhas que faltam**. Sem isso, o segundo remédio não teria onde ser colocado.
- Para isso, transformei o botão "+ Adicionar outro remédio" numa **receita reaproveitável**, a `adicionarRemedio()`. Agora ela é usada pelo botão **e** pelo carregar.

```js
if (campos[0].type === "checkbox" || campos[0].type === "radio") {
  campos.forEach(function (campo) {
    if (campo.value === valor) campo.checked = true;
  });
} else {
  var posicao = usados[nome] || 0;
  if (campos[posicao]) campos[posicao].value = valor;
  usados[nome] = posicao + 1;
}
```
- Para cada par guardado, procura os campos com aquele `name`.
- **Se forem opções** (checkbox ou radio): marca a que tem **o mesmo texto** (`campo.value === valor`).
- **Se forem campos de escrever**: coloca o texto no campo. Mas tem 2 campos "remedio-nome"! O `usados` é um **caderninho** que anota quantos de cada nome já foram usados: o 1º "remedio-nome" vai no 1º campo (posição 0), o 2º no 2º (posição 1)... É como distribuir **cartas em ordem**, uma para cada lugar.
- No fim, `contarPartes()` atualiza a barra e os ícones verdes.
- `carregar();`: a receita roda **uma vez, quando o app abre**.

**3. O recadinho**
```js
function mostrarRecado(texto) {
  recado.textContent = texto;
  recado.classList.add("recado--visivel");
  clearTimeout(relogioRecado);
  relogioRecado = setTimeout(function () {
    recado.classList.remove("recado--visivel");
  }, 2500);
}
```
- Escreve o texto e liga a classe que **mostra** o recado (o CSS faz ele subir e aparecer).
- `setTimeout(..., 2500)`: um **despertador**. "Daqui a 2500 milissegundos (2,5 segundos), tire a classe". Aí o recado some.
- `clearTimeout(relogioRecado)`: se a pessoa tocar duas vezes seguidas, **desliga o despertador antigo** antes de ligar um novo. Senão, o primeiro despertador apagaria o segundo recado antes da hora.

**4. Apagar**
```js
if (!confirm("Apagar toda a ficha deste celular?")) return;
localStorage.removeItem(CHAVE);
ficha.reset();
while (listaRemedios.children.length > 1) {
  listaRemedios.lastElementChild.remove();
}
```
- `confirm(...)`: abre a janelinha do celular com **OK** e **Cancelar**. Se a pessoa cancelar, o `!` ("não") faz o `return` parar tudo aqui. Assim, ninguém apaga a ficha por um toque sem querer.
- `localStorage.removeItem(CHAVE)`: **esvazia a gaveta**.
- `ficha.reset()`: volta **todos os campos** do formulário para vazio, de uma vez.
- `while (...)`: `while` é "**enquanto**". "**Enquanto** tiver mais de 1 linha de remédio, tire a última". Ele repete até sobrar só uma.

**O caminho:** a pessoa marca "Febre" → o `aoMudar` roda → conta as partes → `salvar()` → o `FormData` lê a ficha → o `JSON.stringify` empacota → o `localStorage` guarda. **No outro dia**, ela abre o app → o `carregar()` pega a gaveta → desempacota → cria as linhas de remédio → coloca cada resposta no lugar → a barra mostra quanto já está preenchido.

### O que aprendi (e os erros no caminho)
- **Testei como uma pessoa usaria:**
  - Preenchi nome, idade, sangue, queixa, 2 remédios, "Não tenho" (alergia) e o telefone, toquei em "Salvar ficha" e vi o recadinho.
  - **Fechei e abri o app de novo**: tudo voltou, inclusive as **2 linhas de remédio** com "1x ao dia" e "2x ao dia". A barra mostrou "6 de 10" antes e "6 de 10" depois.
  - O resumo usou a ficha guardada para escrever a anamnese.
  - **Salva sozinha:** marquei "Tosse" sem tocar em salvar, recarreguei, e ela continuava marcada.
  - **Apagar:** cancelando, nada mudou. Confirmando, tudo foi limpo e a gaveta ficou vazia (mesmo depois de abrir de novo).
  - Nenhum erro de JavaScript.
- **Um "erro" que era do meu teste:** a contagem apareceu como "Pergunta 3 de 5", porque o teste leu a barra **da conversa**, que tem o mesmo nome de classe (`progresso__texto`). Quando apontei para a barra **da ficha**, o número estava certo. **Nomes iguais em lugares diferentes confundem: na hora de procurar, digo de onde.**
- **Limite que vale saber:** se a pessoa **limpar os dados do navegador** ou trocar de celular, a ficha some, porque ela só existe naquele aparelho. É o preço de não ter login, e foi uma escolha minha.

---

## 16/12/2026 — Ficha salva também no computador (Live Server) (pedido meu)

### O problema
O PC também vai ser usado de exemplo na apresentação, mas pelo **Live Server** a ficha parecia não salvar.

### O que descobri
- O salvamento **já funcionava no computador**. Testei abrindo o site, clicando em "Abrir o app", preenchendo e abrindo de novo: a ficha voltou.
- A causa era outra: o navegador guarda a "gaveta" (`localStorage`) **separada para cada endereço**. E, no endereço, **conta até o número da porta** (o número depois dos dois-pontos, como em `127.0.0.1:5500`).
- O Live Server usa a porta **5500**, mas, **se ela estiver ocupada** (por exemplo, por outra janela do VS Code com o Live Server ligado), ele pula para a **5501, 5502...** Com outra porta, o navegador acha que é **outro site**, com outra gaveta, e a ficha "some".
- Provei com um teste: liguei um servidor na porta 5599, salvei "Maria Live", desliguei e liguei de novo **na mesma porta**, e a ficha **voltou**. Liguei na porta **5600**, e a ficha veio **vazia**.
- É como ter **dois armários iguais em salas diferentes**: o que guardei no armário da sala 5500 não aparece no da sala 5501.

### Onde mudou
- `.vscode/settings.json` (**arquivo novo**, só deste projeto):
```json
{
  "liveServer.settings.port": 5500,
  "liveServer.settings.host": "127.0.0.1"
}
```
- `port: 5500`: o Live Server **sempre** usa a porta 5500, então o endereço não muda.
- `host: "127.0.0.1"`: sempre o mesmo "nome" de endereço. Cuidado: `localhost:5500` e `127.0.0.1:5500` levam para o mesmo lugar, mas **para o navegador são endereços diferentes**, com gavetas diferentes.

### O que aprendi
- **Antes de mudar o código, testar para achar a causa de verdade.** O código estava certo, e o problema estava no endereço.
- Se o Live Server disser que a **porta 5500 está ocupada**, é porque outro Live Server está ligado. Para desligar, clique em **"Port: 5500"** na barra azul de baixo do VS Code, na janela onde ele estiver ligado.
- Na apresentação, abrir sempre **pelo mesmo endereço**: `http://127.0.0.1:5500/app.html`. Depois de publicado na HostGator, o endereço vai ser sempre o mesmo, então esse problema some.

---

## 16/12/2026 — O QR Code agora abre o PDF (decidido por mim)

### Por que mudei
Antes, o QR Code levava o **texto** do resumo dentro dele. Quem lia com a câmera via só um texto corrido, e não o PDF.
**Eu queria outra coisa:** apontar a câmera e **abrir o PDF** na hora. Decidi também que, para isso, **os dados podem sair do celular**.

Eu tinha duas opções:
- **A:** guardar cada PDF num servidor (na HostGator, com PHP) e o QR levar o endereço dele. Problema: eu passaria a guardar dados de saúde de outras pessoas.
- **B (a que eu escolhi):** o QR leva um **link com os dados dentro dele**. Quem lê abre uma página do Souin, e essa página **monta o PDF no celular de quem leu**. **Nada fica guardado em servidor nenhum.**

### Onde mudou
- `js/pdf-resumo.js` (**arquivo novo**): as peças que o app e a página nova usam juntos: o QR Code, o "pacote" (os dados que vão dentro do link) e o desenho do PDF. Eu tirei essas partes do `resumo.js` e coloquei aqui, para o PDF sair **igualzinho** nos dois lugares.
- `js/resumo.js`: o QR agora leva o **link**, e não mais o texto. A função antiga `textoDoQR` saiu.
- `pdf.html` (**página nova**): é a página que o QR abre. Ela mostra o lugar, a anamnese e o contato, e tem os botões **"Abrir PDF"** e **"Baixar PDF"**. No computador, mostra também a **prévia do PDF** na própria tela.
- `css/pdf.css` (**novo**): o visual da página nova, com as mesmas cores do app. A caixa do lugar muda de cor (casa, UBS, UPA, emergência).
- `js/pdf-pagina.js` (**novo**): o script da página nova.
- `app.html`:
  - entrou `<script src="js/pdf-resumo.js" defer></script>`, **depois** das bibliotecas e **antes** do `resumo.js` (a ordem importa: quem usa uma peça tem que vir depois de quem cria a peça);
  - a dica embaixo do QR virou: "Com a câmera do celular, eles abrem o PDF do seu resumo";
  - a nota do fim virou: "Nada fica guardado em servidor: os dados vão só dentro do link do QR Code, e o PDF é montado no celular de quem lê."
- `pdf.html` tem duas linhas de proteção no `<head>`:
  - `<meta name="robots" content="noindex, nofollow">`: pede ao Google para **não mostrar** essa página nas buscas;
  - `<meta name="referrer" content="no-referrer">`: se alguém clicar num link saindo dela, o outro site **não fica sabendo** de onde a pessoa veio.

### O caminho completo (do celular da paciente até a recepção)
1. A paciente toca em **"Gerar resumo para a unidade"**.
2. O app junta os dados: data, lugar indicado, anamnese e contato.
3. O app **empacota** esses dados: transforma em texto, **comprime** (deixa menor) e troca por letras que podem ir num link.
4. O app monta o link: `.../pdf.html#zXXXXXXX...` (o pacote vai **depois do `#`**).
5. O QR Code guarda esse link.
6. Na recepção, alguém aponta a câmera. O celular abre o link.
7. A página `pdf.html` pega o que vem depois do `#`, **desempacota** e monta o PDF **ali, naquele celular**.

**Por que o `#` é tão importante:** a parte do link que vem **depois do `#`** **nunca é enviada ao servidor**. O navegador pede ao servidor só a página `pdf.html`; os dados ficam no celular de quem abriu. É como um envelope com um bilhete colado **do lado de dentro**: o carteiro (o servidor) leva o envelope, mas não lê o bilhete.

### Como funciona (JavaScript) — `js/pdf-resumo.js`

#### Empacotar: dados → letras de link
```js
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
  return tipo + btoa(binario).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
```
Linha por linha:
- `async function empacotar(dados)`: cria a receita "empacotar", que recebe os `dados`. A palavra **`async`** avisa: "esta receita tem uma parte que **demora um pouquinho**". É como colocar roupa na máquina: você aperta o botão e **espera** terminar antes de estender.
- `var texto = JSON.stringify(dados);`: transforma a "caixa de dados" (o objeto) num **texto só**. Por exemplo: `{"data":"16/12/2026","lugar":{...},"anamnese":"Paciente Maria..."}`.
- `var bytes;` e `var tipo;`: criam duas gavetas vazias, que vão ser preenchidas logo abaixo.
- `if (window.CompressionStream) {`: pergunta: "este navegador sabe **comprimir**?". Quase todos os navegadores novos sabem.
- `new Blob([texto])`: coloca o texto dentro de um "pacotinho de arquivo" (um **Blob**).
- `.stream()`: transforma o pacotinho numa **esteira**, por onde os pedaços vão passando.
- `.pipeThrough(new CompressionStream("deflate-raw"))`: faz a esteira passar por uma **máquina de compressão**. O `"deflate-raw"` é o tipo de compressão (o mesmo jeito que o `.zip` usa). É como **embalar a vácuo**: o conteúdo é o mesmo, mas ocupa menos espaço.
- `await new Response(fluxo).arrayBuffer()`: o **`await`** quer dizer "**espere** a esteira terminar". No fim, pega tudo o que saiu da máquina.
- `new Uint8Array(...)`: transforma o resultado numa **lista de números de 0 a 255** (os "bytes").
- `tipo = "z";`: anota que o pacote foi comprimido.
- `} else {`: se o navegador **não** souber comprimir...
- `bytes = new TextEncoder().encode(texto);`: só transforma o texto em bytes, **sem comprimir**.
- `tipo = "t";`: anota que o pacote **não** foi comprimido.
- `var binario = "";` e o `bytes.forEach(...)`: passa por cada número da lista e troca por uma "letra" (`String.fromCharCode` = "me dê a letra deste número"). Precisa disso porque a próxima ferramenta (`btoa`) só aceita letras.
- `btoa(binario)`: transforma em **base64**, um jeito de escrever qualquer coisa usando só letras, números, `+`, `/` e `=`.
- `.replace(/\+/g, "-")`: troca todo `+` por `-`. O `/\+/g` é uma "busca": `\+` quer dizer "o sinal de mais de verdade", e o `g` quer dizer "**todos**, não só o primeiro".
- `.replace(/\//g, "_")`: troca toda `/` por `_`. Num link, a `/` e o `+` têm outros significados e podem confundir o navegador.
- `.replace(/=+$/, "")`: apaga os `=` do **final** (o `$` quer dizer "no fim"). Eles não fazem falta.
- `return tipo + ...`: devolve o pacote pronto, começando com `z` ou `t`. Esse jeito de escrever chama **base64url** (base64 "de link").

#### Desempacotar: o caminho de volta
```js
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
```
- `pacote.charAt(0)`: pega a **primeira letra** (`z` ou `t`), para saber se tem que descomprimir.
- `pacote.slice(1)`: pega **o resto**, sem a primeira letra.
- `.replace(/-/g, "+").replace(/_/g, "/")`: desfaz as trocas (volta o `-` para `+` e o `_` para `/`).
- `atob(...)`: o contrário do `btoa`: de base64 volta para "letras-bytes".
- `Uint8Array.from(binario, function (letra) { return letra.charCodeAt(0); })`: volta cada letra para o número dela.
- `if (tipo === "z")`: se estava comprimido, passa pela máquina **ao contrário** (`DecompressionStream`), como abrir o saco a vácuo. O `.text()` devolve o texto.
- `else`: se não estava comprimido, só lê os bytes como texto.
- `return JSON.parse(texto);`: transforma o texto de volta na "caixa de dados".

#### O link
```js
function linkDoPDF(pacote) {
  return new URL("pdf.html#" + pacote, location.href).href;
}
```
- `location.href`: o endereço da página onde estou agora (o `app.html`).
- `new URL("pdf.html#" + pacote, location.href)`: monta um endereço **ao lado** do app. Se o app está em `https://meusite.com/app.html`, vira `https://meusite.com/pdf.html#z...`. Por isso funciona igual no meu PC e, depois, na HostGator.
- `.href`: pega o endereço pronto, como texto.

### Como funciona (JavaScript) — `js/resumo.js` (o que mudou)
```js
async function montarResumo() {
  var lido = lerTudo();
  var dados = { data: lido.data, lugar: lido.lugar, anamnese: lido.anamnese, contato: lido.contato };
  var link = linkDoPDF(await empacotar(dados));
  var qr = criarQR(link);
  atual = { dados: dados, qr: qr, link: link };
  ...
}
```
- `montarResumo` virou **`async`**, porque agora espera o `empacotar` terminar.
- `var dados = {...}`: separa **só o que vai para o PDF**. O `fichaVazia` (que serve só para a tela) não entra no link.
- `await empacotar(dados)`: espera o pacote ficar pronto. Depois, `linkDoPDF(...)` monta o link.
- `criarQR(link)`: o QR guarda o **link** (antes guardava o texto inteiro).
- `atual = {...}`: guarda o último resumo, para os botões "Compartilhar" e "Baixar" usarem.

### Como funciona (JavaScript) — `js/pdf-pagina.js` (a página que o QR abre)
```js
function mostrarErro() {
  document.querySelector(".folha__carregando").hidden = true;
  document.querySelector(".folha__erro").hidden = false;
}

async function abrirResumo() {
  var pacote = location.hash.slice(1);
  if (!pacote) return mostrarErro();

  var dados;
  try {
    dados = await desempacotar(pacote);
  } catch (erro) {
    return mostrarErro();
  }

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

  var pdf = criarPDF(dados, criarQR(location.href));
  var endereco = URL.createObjectURL(pdf.output("blob"));
  document.querySelector('[data-pdf="abrir"]').href = endereco;
  document.querySelector('[data-pdf="baixar"]').href = endereco;
  document.querySelector(".folha__previa").src = endereco;

  document.querySelector(".folha__carregando").hidden = true;
  document.querySelector(".folha__conteudo").hidden = false;
}

abrirResumo();
```
O caminho:
- `mostrarErro()`: esconde o "Abrindo o resumo…" e mostra a mensagem de erro. É a "placa de **desvio**", usada quando algo dá errado.
- `location.hash`: é a parte do endereço **a partir do `#`** (ex.: `#zXXXX`). O `.slice(1)` tira o próprio `#` e fica só o pacote.
- `if (!pacote) return mostrarErro();`: o `!` quer dizer "**não**". Se **não** tem pacote (alguém abriu `pdf.html` sozinho), mostra o erro e **para** ali (o `return` encerra a receita).
- `try { ... } catch (erro) { ... }`: "**tente** fazer isto; se **der errado**, faça aquilo". Se o link veio cortado ou estragado, o `desempacotar` dá erro, e o `catch` mostra a mensagem em vez de a página travar. É como provar o leite antes de pôr no café: se estiver estragado, você não usa.
- As linhas com `textContent`: colocam cada informação no lugar certo da tela. Uso **`textContent`** (e não `innerHTML`) porque os dados vêm de um link, que qualquer pessoa pode montar. Com `textContent`, se alguém colocar um código escondido no link, ele aparece **como texto** e **não é executado**.
- `classList.add("folha__lugar--" + dados.lugar.nivel)`: coloca a classe da cor. Se o nível for `ubs`, vira `folha__lugar--ubs`, e o CSS pinta de azul.
- `dados.anamnese || "A pessoa não preencheu a ficha."`: o `||` quer dizer "**ou então**". Se a anamnese estiver vazia, usa a frase de reserva.
- `if (dados.contato)`: só mostra o cartão do contato **se existir** contato.
- `criarPDF(dados, criarQR(location.href))`: monta o PDF **com a mesma função do app**. O QR que vai no PDF é o **próprio link desta página**. Assim, se a unidade **imprimir** o PDF, o QR do papel abre tudo de novo.
- `pdf.output("blob")`: pede ao jsPDF o PDF pronto como "pacotinho de arquivo".
- `URL.createObjectURL(...)`: dá um **endereço temporário** para esse arquivo, que só existe **neste aparelho** e enquanto a página estiver aberta (começa com `blob:`). É como uma **senha de guarda-volumes**: serve para pegar o arquivo, mas só ali.
- As três linhas seguintes colocam esse endereço no botão **"Abrir PDF"**, no botão **"Baixar PDF"** (que tem `download="resumo-souin.pdf"` no HTML, por isso baixa em vez de abrir) e na **prévia** (o `iframe`, a "janelinha" que mostra o PDF no computador).
- No fim, esconde o "Abrindo…" e mostra o conteúdo.
- `abrirResumo();`: a última linha **liga** tudo assim que a página carrega.

### Testes que fiz
- Preenchi uma ficha fictícia (Maria Teste, 68 anos, O+), gerei o resumo e **li o QR com um leitor de QR de verdade**: o texto lido era **exatamente o link**.
- O link ficou com uns **500 caracteres** (graças à compressão) e o QR ficou com **85 a 89 quadradinhos por lado**. Ainda lê com a imagem bem reduzida (150 px).
- Abri o link num navegador "limpo" (como se fosse o celular da recepção, sem a ficha salva): a página mostrou a **mesma anamnese**, o lugar (com a cor azul da UBS) e o contato.
- O **"Baixar PDF"** baixou um PDF de **1 página** com o nome e os remédios.
- No computador, a **prévia do PDF** aparece na tela.
- Link estragado (`pdf.html#zQUEBRADO`) e página sem dados: as duas mostram a **mensagem de erro**, sem travar.
- Testei abrindo direto pelo arquivo e por um servidor local: **funcionou nos dois**, sem nenhum erro de JavaScript.

### O que aprendi (e os erros no caminho)
- **A parte do link depois do `#` não vai para o servidor.** Foi o que permitiu levar os dados sem guardar nada.
- **Comprimir** deixa o link bem menor, e link menor = QR com menos quadradinhos = mais fácil de ler com a câmera.
- **`async` e `await`**: servem para "esperar" uma tarefa que demora, sem travar a página.
- **Separar o que é usado em dois lugares num arquivo só** (`pdf-resumo.js`): se eu mudar o desenho do PDF, muda no app **e** na página do QR ao mesmo tempo.
- **A ordem dos `<script>` importa:** o `pdf-resumo.js` tem que vir antes do `resumo.js` e do `pdf-pagina.js`, que usam as peças dele.
- Erro que conferi: o arquivo foi escrito por um programa, e eu tive medo de as barras das buscas (`/\+/g`) terem saído dobradas. Conferi, e estavam certas.
- ⚠️ **Limite importante:** o QR só abre o PDF **em outro celular** depois que o site estiver **publicado na HostGator**. Hoje o link aponta para o meu computador (`127.0.0.1` ou `file:///`), e outro celular não enxerga o meu PC. No PC, dá para testar copiando o link.
- ⚠️ **Cuidado de privacidade:** agora **quem tiver o link** vê os dados. Por isso a página não aparece no Google (`noindex`), e a nota do app avisa que os dados vão dentro do link. A pessoa só deve mostrar o QR na unidade de saúde.

---

## 16/12/2026 — Primeiro commit do app novo (pedido meu)

### O que fiz
- Juntei num commit tudo o que foi feito desde a primeira versão: o app novo (`app.html`), a ficha, as queixas com a anamnese, o mapa, o resumo em PDF com QR Code, a página `pdf.html` e o topo novo do site.
- Antes do commit, conferi se algum arquivo do projeto falava de assistente ou de ferramenta de programação. Tirei essas frases dos planos em `docs/`.
- Uma pasta de ferramenta que fica no meu computador agora é ignorada pelo git **só aqui**, no arquivo `.git/info/exclude`, que não vai para o repositório. Por isso apaguei o `.gitignore`.

### O que aprendi
- O `.gitignore` vai **junto** com o projeto para o GitHub, e qualquer pessoa pode ler. Já o `.git/info/exclude` faz a mesma coisa (manda o git ignorar arquivos), mas fica **só no meu computador**.
- **Commit** é como tirar uma **foto** do projeto naquele momento: se algo quebrar depois, dá para voltar para a foto.

---

## 16/12/2026 — Publiquei na Vercel, em modo privado (pedido meu)

### O que fiz
- Escolhi a **Vercel** por enquanto, e **privada**: só quem entra na minha conta da Vercel consegue abrir.
- Projeto na Vercel: **souin**. Endereço protegido: `https://souin-ak-c9a8.vercel.app` (pede login da Vercel).
- `.vercelignore` (**novo**, só no meu computador): é a lista do que **não** sobe para a Vercel: a pasta da ferramenta, o `.vscode`, a pasta `.vercel` e o `.env.local`.
- A Vercel criou sozinha um `.env.local` com uma **chave de acesso** e um `.gitignore`. A chave **nunca** pode ir para o GitHub, então mandei o git ignorar esses arquivos pelo `.git/info/exclude` e apaguei o `.gitignore` que ela criou.

### O erro no caminho
- Eu achei que ia sair uma "prévia" (protegida), mas a versão nova da Vercel publicou direto como **produção**. Com isso, ela criou também o endereço curto **`souin.vercel.app`**, que ficou **público** (abre sem login). Os outros dois endereços ficaram protegidos.
- A proteção grátis da Vercel ("Standard Protection") protege **tudo, menos o endereço principal de produção**.
- Para ficar privado de verdade, era preciso **tirar o endereço `souin.vercel.app`**. A Vercel pediu a **minha aprovação**, eu aprovei, e ele saiu do ar. Conferi: agora ele dá "não encontrado" (erro 404), e os outros dois endereços pedem login.
- Cuidado: se eu publicar de novo como **produção**, a Vercel pode criar o endereço curto outra vez. Enquanto for privado, publicar só como **prévia**.
- **Depois (16/12):** o painel da Vercel ainda mostrava `souin.vercel.app`, porque o endereço continuava **registrado no projeto**, mesmo sem abrir nada. Aprovei, e ele foi **removido do projeto** também. Agora o projeto não tem nenhum domínio público. (No painel, os domínios ficam em **Environments → Production**, e não em Settings → General, onde fica o perigoso "Excluir Projeto".)
- No site só tem dados **fictícios**, e a ficha de cada pessoa fica no celular dela, então nada pessoal ficou exposto.

### O que aprendi
- Na Vercel, **prévia** = protegida e **produção** = endereço principal, aberto. Antes de publicar, conferir para qual dos dois vai.
- Arquivo `.env` guarda **chaves secretas**: nunca vai para o git nem para a internet.

---

## 16/12/2026 — O app volta a abrir na Annie ("Oi! Eu sou a Annie") (achado meu)

### O problema
Abrindo o app no celular, a tela **"Oi! Eu sou a Annie"** não aparecia: depois da animação da logo, o app ia direto para o **Início**.

### Por quê
- As telas do app trocam pelo endereço: `app.html#nome` mostra a Annie, `app.html#inicio` mostra o Início.
- Quando o endereço **não tem nada depois do `#`** (é assim que o celular abre), o CSS mostrava o **Início** como tela padrão.
- **Nenhum botão** levava para `#nome`. A tela da Annie só aparecia nos celulares de exemplo da página do computador, que abrem `app.html#nome` direto.

### Onde mudou
`css/app.css`: a tela padrão (quando o endereço não tem `#`) virou a **tela da Annie**.
```css
.tela:target,
.telas:not(:has(.tela:target)) .tela--nome { ... }
```
- `.telas:not(:has(.tela:target))` quer dizer: "quando **nenhuma** tela está no endereço".
- Nas regras que deixam a tela da Annie **ocupando a tela toda** e **escondem o menu**, coloquei esse mesmo caso, para ela ficar igual a quando abre por `#nome`.
- Tirei a regra que marcava "Início" no menu quando não tinha `#` (o menu fica escondido nessa tela).

### Testes
- Abrindo `app.html` como celular: aparece a Annie, sem o menu. O **→** e o **Pular** levam para o Início.
- O site no celular manda para o app, e a Annie aparece.
- No computador, os celulares de exemplo continuam mostrando a tela certa.

### O que aprendi
- No CSS, a **tela padrão** é a que aparece quando o endereço não tem `#`. Ela tem que ser a **primeira** do caminho da pessoa.

---

## 16/12/2026 — "Resumo da Annie" igual ao do site, com os dados de verdade (pedido meu)

### Por que mudei
O exemplo de resumo da página do computador (a lista "Para quem / O que sente / Sinais de alerta / Tipo sanguíneo / Alergia") estava **diferente** do resumo do app, que só tinha o texto da anamnese. Eu gostei do jeito do site e pedi para o app gerar **igual**, com o nome, a idade, o que a pessoa sente, os sinais de alerta e o resto da ficha. Também no **PDF**.

### Onde mudou
- `js/resumo.js`: a função nova `itensDoResumo()` monta a lista com as respostas da ficha. As 5 primeiras linhas aparecem sempre, como no site; as outras (remédios, comorbidades, cirurgias, vacinas, ajuda, contato) só aparecem se a pessoa preencheu.
- `js/pdf-resumo.js` (o arquivo que o app e a página do QR usam juntos):
  - `mostrarItens()`: desenha a lista na tela;
  - `escreverItens()`: desenha a lista no PDF, com o rótulo à esquerda e a resposta à direita;
  - `eAlerta()`: diz se a linha é um sinal de alerta, para ela ficar **vermelha**.
- `app.html`: no resumo, entrou o cartão **"Resumo da Annie"**, antes da anamnese. A linha separada do contato saiu, porque o contato agora está dentro da lista.
- `pdf.html` e `js/pdf-pagina.js`: a página do QR mostra a mesma lista. O bloco separado do contato também saiu.
- `css/app.css` e `css/pdf.css`: a lista em duas colunas, igual à do site. No celular, a coluna dos rótulos ocupa no máximo **36%** da largura, para sobrar espaço para as respostas.
- `index.html`: o exemplo do site ficou no mesmo formato do app ("Rosa, 72 anos", "Tosse e cansaço, há 3 dias ou mais, moderada", "Nenhum marcado"). Também corrigi o texto que ainda dizia "nada é enviado para lugar nenhum", porque agora os dados vão dentro do link do QR.

### O que o app escreve (exemplo fictício)
| Rótulo | Resposta |
|---|---|
| Para quem | Maria Teste, 68 anos |
| O que sente | Febre e falta de ar, há 1 ou 2 dias, forte, piorando |
| Sinais de alerta | **Falta de ar** (em vermelho) |
| Tipo sanguíneo | O+ |
| Alergia | Dipirona |
| Remédios | Losartana 50 mg (1x ao dia) |
| Comorbidades | Pressão alta e diabetes |
| Cirurgias e internações | vesícula, 2019 |
| Vacinas | Sim, em dia |
| Contato de emergência | Ana (filha) · (11) 98888-7777 |

Embaixo da lista continua a **anamnese** (o texto corrido, com os termos médicos).

### Diferença entre a lista e a anamnese
- A **anamnese** usa o `data-frase` de cada opção, que é o termo médico ("falta de ar (dispneia)").
- A **lista** usa o `value`, que é **a palavra que a pessoa marcou** ("Falta de ar"). Assim fica fácil de ler, como no site.

### Como funciona (JavaScript) — as peças novas do `js/resumo.js`

#### `valoresMarcados`: o que a pessoa marcou num grupo
```js
function valoresMarcados(nome) {
  var campos = document.querySelectorAll('.ficha input[name="' + nome + '"]:checked:not([data-nada])');
  return Array.prototype.map.call(campos, function (campo) {
    return campo.value;
  });
}
```
- `document.querySelectorAll(...)`: procura **todos** os elementos da página que combinam com a "descrição" entre parênteses.
- A descrição, por partes:
  - `.ficha input`: os campos dentro da ficha;
  - `[name="' + nome + '"]`: só os do grupo pedido (por exemplo, `queixa`). O `+` **cola** os pedaços de texto;
  - `:checked`: só os **marcados**;
  - `:not([data-nada])`: **menos** a opção "nada" (Não tenho, Nenhuma...), que tem o `data-nada` no HTML.
- `Array.prototype.map.call(campos, function (campo) {...})`: passa por **cada campo** encontrado e troca pelo `campo.value` (o texto da opção). É como pegar uma pilha de etiquetas e copiar **só o que está escrito** em cada uma, numa lista.
- `return`: devolve a lista, por exemplo `["Febre", "Falta de ar"]`.

#### `minusculasDepois`: só a primeira com letra maiúscula
```js
function minusculasDepois(lista) {
  return lista.map(function (item, posicao) {
    return posicao === 0 ? item : item.toLowerCase();
  });
}
```
- `lista.map(...)`: faz uma **lista nova**, passando por cada item.
- `function (item, posicao)`: para cada item, o `map` entrega **o item** e **a posição** dele (a primeira posição é **0**, não 1).
- `posicao === 0 ? item : item.toLowerCase()`: é um "se" curto. Lê-se: "**se** a posição é 0, **então** deixa o item como está; **senão**, passa para minúsculas". O `?` é o "então" e o `:` é o "senão".
- Resultado: `["Febre", "Falta de ar"]` vira `["Febre", "falta de ar"]`, e depois o `emLista` junta em "Febre e falta de ar".
- Erro no caminho: na primeira versão, as comorbidades saíram "Pressão alta e **D**iabetes". Criei esta função e usei nos dois lugares.

#### `listaOuNada`: a resposta de um grupo com a opção "nada"
```js
function listaOuNada(nome, outro, fraseNada) {
  if (marcouNada(nome)) return fraseNada;
  return emLista(minusculasDepois(valoresMarcados(nome)).concat(escrito(outro)));
}
```
- `if (marcouNada(nome)) return fraseNada;`: se a pessoa marcou "Não tenho", devolve a frase do nada (por exemplo, "Não tem") e **para** ali.
- Senão: pega o que foi marcado, deixa as minúsculas certas, `.concat(...)` **junta** com o que a pessoa escreveu no campo "outra", e o `emLista` transforma em "a, b e c".

#### `itensDoResumo`: a lista inteira
O pedaço mais importante:
```js
var alertas = queixas.filter(function (q) { return ALERTAS.indexOf(q) !== -1; });
```
- `ALERTAS` é a lista `["Dor no peito", "Falta de ar"]`, as mesmas queixas que já mostravam o aviso vermelho na ficha.
- `queixas.filter(...)`: o `filter` é uma **peneira**: fica só com os itens em que a resposta é "sim".
- `ALERTAS.indexOf(q)`: procura a queixa na lista de alertas. Se **não acha**, devolve **-1**. Então `!== -1` quer dizer "**achou**".

E o fim da função:
```js
var itens = [
  ["Para quem", paraQuem || SEM_RESPOSTA],
  ...
  ["Contato de emergência", lerContato()]
];
return itens.filter(function (item, posicao) {
  return posicao < 5 || item[1] !== "";
});
```
- Cada item é uma **dupla**: `[rótulo, resposta]`. O `item[0]` é o rótulo e o `item[1]` é a resposta.
- `paraQuem || SEM_RESPOSTA`: "o nome e a idade **ou então** 'Não informado'".
- No `filter` do fim: `posicao < 5` (as 5 primeiras linhas sempre ficam) `||` (**ou**) `item[1] !== ""` (a resposta não está vazia). Assim, quem não toma remédio, por exemplo, não vê uma linha "Remédios" vazia.

### Como funciona (JavaScript) — as peças novas do `js/pdf-resumo.js`

#### `eAlerta`: esta linha é um sinal de alerta?
```js
var SEM_ALERTA = "Nenhum marcado";

function eAlerta(item) {
  return item[0] === "Sinais de alerta" && item[1] !== SEM_ALERTA;
}
```
- Devolve **verdadeiro** quando o rótulo é "Sinais de alerta" **e** (`&&`) a resposta **não** é "Nenhum marcado".
- A frase "Nenhum marcado" fica numa gaveta só (`SEM_ALERTA`), usada no `resumo.js` e aqui. Se um dia eu mudar a frase, muda nos dois lugares juntos.

#### `mostrarItens`: a lista na tela
```js
function mostrarItens(lista, itens) {
  lista.textContent = "";
  (itens || []).forEach(function (item) {
    var rotulo = document.createElement("dt");
    var resposta = document.createElement("dd");
    rotulo.textContent = item[0];
    resposta.textContent = item[1];
    if (eAlerta(item)) resposta.className = "alerta";
    lista.append(rotulo, resposta);
  });
}
```
- `lista.textContent = "";`: **apaga** o que tinha antes. Sem isso, cada vez que a pessoa abrisse o resumo, a lista ia **repetir** embaixo.
- `(itens || [])`: se não vier lista nenhuma (um link antigo, por exemplo), usa uma lista **vazia**, e nada quebra.
- `document.createElement("dt")`: **cria** uma etiqueta HTML nova, ainda fora da página. O `<dt>` é o **rótulo** e o `<dd>` é a **resposta** (são as etiquetas de "lista de definições", as mesmas do site).
- `textContent`: coloca o texto **como texto**, nunca como código (segurança: os dados vêm de um link).
- `resposta.className = "alerta"`: coloca a classe que o CSS pinta de vermelho.
- `lista.append(rotulo, resposta)`: **pendura** as duas etiquetas na lista da página. Só aí elas aparecem.
- É como montar um **varal**: tira as roupas de antes, e para cada peça pendura o pregador com o nome (rótulo) e a peça (resposta).

#### `escreverItens`: a lista no PDF
- `var colunaRotulo = 48;`: os rótulos ocupam 4,8 cm; as respostas começam depois.
- Para cada item: mede quantas linhas a resposta vai ocupar (`splitTextToSize`), vê se ainda cabe na folha (se não couber, `addPage` cria outra folha), escreve o rótulo em cinza e a resposta em negrito, **em vermelho** se for alerta, e desce o "cursor" (`y`) para a próxima linha.

### Testes
- Ficha fictícia cheia: a lista saiu com as **10 linhas** certas no app, na página do QR e no PDF.
- O PDF continua com **1 página**.
- O link ficou maior (cerca de **780** caracteres), e o QR ficou com **105** quadradinhos por lado. Ainda **lê** com a imagem reduzida a 150 px.
- Ficha vazia: a lista fica escondida e aparece o aviso "Sua ficha está vazia".
- Nenhum erro de JavaScript.

### O que aprendi
- `value` é o texto "de gente"; `data-frase` é o texto "de médico". Cada um serve para uma parte do resumo.
- `filter` = **peneira**; `map` = **copiar transformando**; `forEach` = **fazer algo com cada um**.
- Quanto mais coisas vão dentro do link, **maior o QR**. Por enquanto ainda lê bem, mas é bom não colocar muito mais coisa.

---

## 16/12/2026 — Repositório no GitHub e Vercel configurada (pedido meu)

### O que fiz
- Criei o repositório **`Annaksh/souin`** no GitHub, **privado** por enquanto: https://github.com/Annaksh/souin
- Enviei os commits para lá (`git push`). Antes, conferi que **nenhum commit** fala de ferramenta de programação.
- Segui o guia de começo da Vercel:
  - a ferramenta da Vercel no terminal foi **atualizada** (da 69.2.0 para a 69.4.0) e continua logada na minha conta (annaksh);
  - conferi que a conexão com a Vercel funciona: ela achou a minha equipe **AK**.
- Publiquei a correção da tela da Annie como **prévia** (protegida, pede login): https://souin-a4xtcvg5x-ak-c9a8.vercel.app

### O que **não** fiz (de propósito)
- **Não liguei a Vercel ao GitHub.** Se ligar, cada `git push` na `main` publica sozinho como **produção**, e o endereço público `souin.vercel.app` pode voltar. Deixo para quando eu quiser abrir o site para todos.

### O que aprendi
- `git push` = **mandar** os commits do meu computador para o GitHub. O `origin` é o "apelido" do endereço do repositório.
- Repositório **privado** = só eu vejo. Dá para trocar para **público** depois, nas configurações do GitHub (para a entrega, ele precisa ser público).
- Cada publicação de **prévia** na Vercel ganha um **endereço novo**.
- Prévia com o "Resumo da Annie" (16/12): https://souin-3vxx69pdu-ak-c9a8.vercel.app/app.html (pede login da Vercel).

---

## 16/12/2026 — Site público na Vercel: souin.vercel.app (decidido por mim)

### O que decidi
- O **código** continua **privado** no GitHub, mas o **site** fica **público** na Vercel, para eu mandar o link e as pessoas abrirem **sem login**.
- Endereço para mandar: **https://souin.vercel.app** (no celular, ele leva direto para o app).

### O que fiz
- Publiquei como **produção** (`vercel deploy --prod`) e coloquei de volta o endereço `souin.vercel.app` no projeto.
- No `.vercelignore` (a lista do que **não** sobe para a Vercel), entraram também o `DIARIO.md` e a pasta `docs`. Eles não fazem parte do site, então ninguém consegue abrir `souin.vercel.app/DIARIO.md`. Conferi: dá 404, igual ao `.env.local` (a chave secreta).

### Testes no site de verdade
- Abrindo `souin.vercel.app` como celular: foi para o app e mostrou a Annie.
- Preenchi uma ficha fictícia (Rosa Teste, 72 anos, dor no peito), gerei o resumo e li o QR: ele leva para `https://souin.vercel.app/pdf.html#...`.
- Abri esse link num navegador "limpo" (como o celular da recepção): apareceu o Resumo da Annie, com "Dor no peito" nos sinais de alerta, e o PDF ficou pronto.
- **Agora o QR funciona de verdade em outro celular**, porque o site está na internet.

### O que aprendi
- **Código privado e site público são coisas diferentes.** O GitHub guarda o código (privado). A Vercel mostra o site (público). Mas atenção: o HTML, o CSS e o JavaScript do site **qualquer pessoa consegue ver** pelo navegador (no "Exibir código-fonte"), porque o navegador precisa baixar esses arquivos para mostrar o site. O que fica protegido de verdade é o **resto**: o diário, os planos e o histórico dos commits.
- Na Vercel, os endereços de cada versão (`souin-xxxx-ak-c9a8.vercel.app`) continuam pedindo login. Só o endereço principal, `souin.vercel.app`, é aberto.
- Para atualizar o site público depois: `vercel deploy --prod`.

---

## 16/12/2026 — O Início chama a pessoa pelo nome dela (achado meu)

### O problema
Eu contava o meu nome para a Annie, mas o Início continuava dizendo **"Boa tarde, Maria!"**. O "Maria" e o "Boa tarde" estavam **escritos direto no HTML**, então nunca mudavam.

### Onde mudou
- `js/nome.js` (**arquivo novo**): guarda o nome que a pessoa conta para a Annie e mostra no Início.
- `app.html`:
  - entrou `<script src="js/nome.js" defer></script>`;
  - o texto fixo virou `Olá!` / `Que bom te ver.` (é o que aparece se o JavaScript não carregar).

### Como ficou
- Com nome: **"Boa noite, Joana!"**. Só o **primeiro nome**: "Joana da Silva" vira "Joana".
- Sem nome (quem tocou em "Pular"): **"Boa noite! Que bom te ver."**
- O "Bom dia / Boa tarde / Boa noite" muda **pela hora do celular**.
- Quem volta ao app encontra o nome **já preenchido** na conversa com a Annie.
- O nome também entra no resumo, se a pessoa não escreveu o nome na ficha.

### Como funciona (JavaScript) — `js/nome.js`, parte por parte

```js
var CHAVE_NOME = "souin-nome";
var campoNome = document.querySelector("#campo-nome");
```
- `CHAVE_NOME`: o nome da "gaveta" do `localStorage` onde o nome fica guardado. É uma gaveta **separada** da ficha (`souin-ficha`).
- `campoNome`: guarda o campo onde a pessoa digita o nome, para não ter que procurar de novo toda vez. É como deixar a caneta **ao lado** do caderno.

```js
function lerNome() {
  try {
    return localStorage.getItem(CHAVE_NOME) || "";
  } catch (erro) {
    return "";
  }
}
```
- `localStorage.getItem(CHAVE_NOME)`: abre a gaveta e pega o que tem dentro. Se estiver vazia, vem `null` (nada).
- `|| ""`: "**ou então** um texto vazio". Assim o resto do código sempre recebe um texto.
- `try / catch`: alguns navegadores (por exemplo, no modo anônimo de certos celulares) **não deixam** usar o `localStorage` e dão erro. O `catch` segura o erro e devolve vazio, e o app continua funcionando.

```js
function saudacaoDaHora() {
  var hora = new Date().getHours();
  if (hora >= 5 && hora < 12) return "Bom dia";
  if (hora >= 12 && hora < 18) return "Boa tarde";
  return "Boa noite";
}
```
- `new Date()`: pega **a data e a hora de agora**, do relógio do celular.
- `.getHours()`: só a hora, de **0 a 23**.
- `hora >= 5 && hora < 12`: "a hora é **5 ou mais** **e** (`&&`) **menor que 12**", ou seja, das 5h às 11h59 → "Bom dia".
- Das 12h às 17h59 → "Boa tarde". Qualquer outra hora (18h às 4h59) → "Boa noite".
- Cada `return` **encerra** a função: quando um `if` dá certo, as linhas de baixo nem são lidas. É como uma **escada**: desce até achar o degrau certo e para ali.

```js
function mostrarNome() {
  var nome = lerNome();
  var primeiro = nome.split(" ")[0];
  ...
  if (primeiro) {
    saudacao.textContent = saudacaoDaHora() + ",";
    titulo.textContent = primeiro + "!";
  } else {
    saudacao.textContent = saudacaoDaHora() + "!";
    titulo.textContent = "Que bom te ver.";
  }
}
```
- `nome.split(" ")`: **corta** o texto em cada espaço: "Joana da Silva" vira `["Joana", "da", "Silva"]`.
- `[0]`: pega o **primeiro pedaço** (lembrando: a contagem começa em 0) → "Joana".
- `if (primeiro)`: se tem nome, escreve "Boa noite," em cima e "Joana!" embaixo. Senão, "Boa noite!" e "Que bom te ver.".
- `textContent`: coloca o nome **como texto**. Se alguém digitar um código no lugar do nome, ele aparece escrito e **não é executado**.

```js
document.querySelector(".nome__campo").addEventListener("submit", function () {
  var nome = campoNome.value.trim();
  try {
    if (nome) localStorage.setItem(CHAVE_NOME, nome);
  } catch (erro) {
  }
  mostrarNome();
});
```
- `addEventListener("submit", ...)`: fica **esperando** a pessoa tocar na setinha **→** (que envia o formulário do nome).
- `.value.trim()`: pega o que foi digitado e tira os espaços das pontas ("  Joana da Silva " → "Joana da Silva").
- `if (nome) localStorage.setItem(CHAVE_NOME, nome);`: se a pessoa digitou algo, **guarda** na gaveta.
- `mostrarNome()`: atualiza o Início na hora.
- Quem muda de tela (para o Início) continua sendo o `resumo.js`, que já cuidava de todos os formulários do app. Os dois "ouvem" o mesmo toque, cada um fazendo a sua parte.

```js
campoNome.value = lerNome();
mostrarNome();
```
- Estas duas linhas rodam **assim que o app abre**: colocam o nome guardado no campo da Annie e escrevem a saudação no Início.

### Testes
- Sem nome ("Pular"): "Boa noite! Que bom te ver."
- Com "  Joana da Silva ": "Boa noite, Joana!", e a tela foi para o Início.
- Abrindo o app de novo: o campo já veio com "Joana da Silva" e o Início com "Joana!".
- O resumo usou "Joana da Silva" no "Para quem".
- Nenhum erro de JavaScript.

### O que aprendi
- Texto escrito **direto no HTML** nunca muda. Para mudar com a pessoa, quem escreve tem que ser o **JavaScript**.
- `split` corta um texto em pedaços; `[0]` pega o primeiro.
- `new Date().getHours()` dá a hora do aparelho.

---

## 16/12/2026 — "Salvar ficha" já abre o resumo, e o melhor lugar vem da ficha (decidido por mim)

### Por que mudei
Antes, o resumo (o PDF com QR Code) só saía **depois da conversa com a Annie**, pelo botão "Gerar resumo para a unidade" do resultado. E o "lugar indicado" vinha dessa conversa.
**Decidi assim:**
- A **ficha** e a **conversa com a Annie** são coisas **separadas**. Conversa com a Annie quem quiser.
- Quando eu toco em **"Salvar ficha"** (mesmo sem ter preenchido tudo), o app **abre na hora** o resumo: o QR Code, o **melhor lugar para ir** e a ficha.
- O melhor lugar é escolhido **pela própria ficha**, sem depender da conversa.

### Onde mudou
- `app.html`:
  - o formulário da ficha agora vai para `#resumo` (antes ia para `#inicio`);
  - no resultado da conversa, **saiu** o botão "Gerar resumo para a unidade";
  - no resumo: a seta de voltar leva para a **ficha**, o rótulo virou **"Melhor lugar para ir agora"**, entrou o **porquê** do lugar e o link **"Editar minha ficha"**.
- `js/resumo.js`: a função antiga `lerLugar` (que lia a tela do resultado da conversa) virou `escolherNivel` + `lugarPelaFicha`.
- `pdf.html`, `js/pdf-pagina.js`, `css/pdf.css` e `js/pdf-resumo.js`: a página do QR e o PDF também mostram o **porquê**.
- `index.html`: os textos do site agora contam que o resumo sai ao **salvar a ficha**.

### A regra do melhor lugar (do mais grave para o mais leve)
| Se a ficha tem... | Lugar | Porquê que aparece |
|---|---|---|
| Dor no peito ou falta de ar | **Ligue 192 ou vá à emergência** | "Você marcou dor no peito, que pode ser emergência." |
| Intensidade **forte** | **Vá à UPA 24h** | "Você marcou que o que sente está forte." |
| Machucado ou corte | **Vá à UPA 24h** | "Machucado ou corte precisa ser visto logo." |
| Nenhuma queixa | **Procure a UBS** | "Sem queixa marcada: a UBS cuida das consultas e do acompanhamento." |
| Queixa **leve**, **sem piorar**, pessoa de **2 a 59 anos** (ou sem idade) | **Cuide-se em casa** | "Queixa leve e sem sinais de alerta. Se piorar, procure a UBS." |
| Qualquer outro caso | **Procure a UBS** | "Queixa sem sinais de alerta: a UBS do bairro cuida disso." |

- Crianças pequenas (menos de 2 anos) e pessoas de 60 anos ou mais **nunca** recebem "em casa": vão para a UBS, por cuidado.
- **Não é diagnóstico.** É uma regra simples e cuidadosa, para orientar. Antes de apresentar, vale mostrar a regra para alguém da saúde.

### Como funciona (JavaScript) — `escolherNivel()`
```js
function escolherNivel() {
  var queixas = valoresMarcados("queixa");
  var temOutra = escrito("queixa-outra") !== "";
  var forca = valoresMarcados("queixa-forca")[0] || "";
  var evolucao = valoresMarcados("queixa-evolucao")[0] || "";
  var idade = parseInt(escrito("idade"), 10);

  var alertas = queixas.filter(function (q) { return ALERTAS.indexOf(q) !== -1; });
  if (alertas.length > 0) {
    return ["emergencia", "Você marcou " + emLista(alertas).toLowerCase() + ", que pode ser emergência."];
  }
  if (forca === "Forte") return ["upa", "Você marcou que o que sente está forte."];
  if (queixas.indexOf("Machucado ou corte") !== -1) return ["upa", "Machucado ou corte precisa ser visto logo."];
  if (queixas.length === 0 && !temOutra) {
    return ["ubs", "Sem queixa marcada: a UBS cuida das consultas e do acompanhamento."];
  }
  var idadeComum = isNaN(idade) || (idade >= 2 && idade < 60);
  if (forca === "Leve" && evolucao !== "Piorando" && idadeComum) {
    return ["casa", "Queixa leve e sem sinais de alerta. Se piorar, procure a UBS."];
  }
  return ["ubs", "Queixa sem sinais de alerta: a UBS do bairro cuida disso."];
}
```
Linha por linha:
- `valoresMarcados("queixa")`: a lista das queixas marcadas, por exemplo `["Febre", "Tosse"]` (a mesma função do Resumo da Annie).
- `escrito("queixa-outra") !== ""`: "a pessoa escreveu **alguma coisa** em 'Outra queixa'?". Dá **verdadeiro** ou **falso**.
- `valoresMarcados("queixa-forca")[0] || ""`: a intensidade marcada (Leve, Moderada ou Forte). Como só dá para marcar uma, pego a **primeira** (`[0]`). Se não marcou nada, fica `""` (vazio).
- `parseInt(escrito("idade"), 10)`: transforma o texto da idade em **número** ("68" vira 68). O `10` quer dizer "número do jeito normal, com os dígitos de 0 a 9". Se o campo estiver vazio, o resultado é `NaN` ("não é um número").
- `queixas.filter(...)`: a **peneira** que fica só com as queixas de alerta (as da lista `ALERTAS`).
- `if (alertas.length > 0)`: o `.length` é **quantos itens** a lista tem. Se tem pelo menos um alerta...
- `return ["emergencia", "..."]`: devolve uma **dupla**: o nível e o porquê. O `return` **encerra** a função na hora: as regras de baixo nem são olhadas. Por isso a ordem é **do mais grave para o mais leve**. É como uma **triagem de verdade**: primeiro se olha o que pode ser grave.
- `emLista(alertas).toLowerCase()`: "Dor no peito e Falta de ar" vira "dor no peito e falta de ar", para caber no meio da frase.
- `forca === "Forte"`: o `===` compara se é **exatamente igual**.
- `queixas.indexOf("Machucado ou corte") !== -1`: "achou 'Machucado ou corte' na lista?" (o `indexOf` devolve -1 quando **não** acha).
- `queixas.length === 0 && !temOutra`: "**nenhuma** queixa marcada **e** (`&&`) **não** (`!`) escreveu outra".
- `isNaN(idade)`: "a idade **não** é um número?" (ou seja, a pessoa não escreveu a idade).
- `idade >= 2 && idade < 60`: de 2 até 59 anos.
- `var idadeComum = isNaN(idade) || (...)`: a idade é "comum" se **não foi informada** **ou** (`||`) está entre 2 e 59.
- `forca === "Leve" && evolucao !== "Piorando" && idadeComum`: as **três** coisas precisam ser verdade ao mesmo tempo para ficar **em casa**.
- A última linha é o "**senão**" de tudo: se nenhuma regra de cima serviu, vai para a UBS.

### Como funciona (JavaScript) — `lugarPelaFicha()`
```js
function lugarPelaFicha() {
  var escolha = escolherNivel();
  var nivel = escolha[0];
  var lugar = { nivel: nivel, titulo: TITULOS[nivel], motivo: escolha[1], unidade: "" };
  var unidade = document.querySelector("#mapa .unidade--" + TIPO_NO_MAPA[nivel]);
  if (unidade) { ... }
  return lugar;
}
```
- `escolha[0]` é o nível (por exemplo, `"upa"`) e `escolha[1]` é o porquê.
- `TITULOS[nivel]`: procura o título na "tabela" `TITULOS`. Com `"upa"`, vem "Vá à UPA 24h". É como procurar uma palavra no **dicionário**.
- `TIPO_NO_MAPA[nivel]`: diz qual tipo de unidade procurar no mapa (a emergência usa o hospital). Para "casa" não existe tipo, então não aparece unidade nenhuma.
- O resto pega o nome e a distância da unidade na lista do mapa, como já era antes.

### Testes (8 casos, todos certos)
- Dor no peito → emergência; tosse forte → UPA; machucado → UPA; nada marcado → UBS; tosse leve aos 30 anos → em casa; tosse leve aos 70 anos → UBS; febre leve piorando → UBS; febre moderada → UBS.
- Tocar em "Salvar ficha" levou direto ao resumo, com o aviso "Ficha salva neste celular ✓".
- A página do QR e o PDF mostraram "Melhor lugar para ir agora" e o porquê. O PDF continua com 1 página.
- "Editar minha ficha" voltou para a ficha, com tudo ainda preenchido.
- O resultado da conversa não tem mais o botão do resumo.
- Nenhum erro de JavaScript.

### O que aprendi
- A **ordem dos `if`** importa: com `return`, a primeira regra que serve é a que vale. Por isso o mais grave vem primeiro.
- `parseInt` transforma texto em número; `isNaN` pergunta se **não** é número.
- Separar as partes do app (ficha × conversa) deixa cada uma mais simples.

---

## 16/12/2026 — README mudado pelo site do GitHub (**feito por mim, sozinho(a)**)

### O que mudei
- No site do GitHub, mudei o título do `README.md` e melhorei a formatação (2 commits: "Change project title to 'SOUIN?'" e "Fix README header and improve formatting").

### O que aconteceu depois (e o que aprendi)
- Quando o computador tentou enviar o commit seguinte, o GitHub **recusou** ("git pull before pushing again"). Motivo: o GitHub tinha os meus 2 commits novos, que o computador ainda não tinha.
- A solução foi `git pull --rebase`: **puxa** o que está no GitHub e coloca o commit do computador **por cima**. Depois disso, o `git push` funcionou.
- É como duas pessoas escrevendo no mesmo caderno: antes de escrever a página nova, eu leio o que a outra escreveu.
- Dica: quando eu mudar algo direto no site do GitHub, é bom avisar, para o computador puxar antes.

---

## 16/12/2026 — O nome para a Annie começa sempre em branco (pedido meu)

### O problema
Eu preenchi com o meu nome, compartilhei o link e abri de novo: o campo do nome já vinha **com o meu nome**. Coloquei outro nome, e da vez seguinte vinha com **o nome dessa outra pessoa**.
Eu quero que **cada pessoa que entra** encontre o campo **em branco**, sem o nome de quem entrou antes.

### Por que acontecia
Na mudança anterior, o `js/nome.js` **guardava** o nome no aparelho (`localStorage`) e colocava de volta no campo. Num aparelho usado por várias pessoas (como o PC da apresentação), isso mostra o nome de quem veio antes.

### Onde mudou
- `js/nome.js`: o nome **não é mais guardado**. Ele vale só **enquanto a pessoa está usando** o app (fica numa "variável", que some quando a página fecha).
- O app **apaga** o nome que a versão anterior tinha guardado (`localStorage.removeItem("souin-nome")`).
- `app.html`: no campo do nome, `autocomplete="given-name"` virou `autocomplete="off"`. Assim o navegador **não sugere** nomes já digitados antes.

### Como funciona (JavaScript) — o que mudou no `js/nome.js`
```js
var nomeAgora = "";
```
- Uma "gaveta" que existe **só na memória da página**. Quando a página fecha ou recarrega, ela volta a ficar vazia. É como escrever num **quadro branco**: quando a aula acaba, apaga.
- A diferença para o `localStorage`: o `localStorage` é um **armário** que continua lá depois de fechar o navegador.

```js
try {
  localStorage.removeItem("souin-nome");
} catch (erro) {
}
```
- `removeItem`: **tira** a gaveta "souin-nome" do armário. Serve para limpar o nome que a versão anterior guardou nos aparelhos que já usaram o app.

```js
document.querySelector(".nome__campo").addEventListener("submit", function () {
  nomeAgora = campoNome.value.trim();
  mostrarNome();
});
```
- Quando a pessoa toca em **→**, o nome vai para o `nomeAgora` (o quadro branco), e o Início mostra "Boa noite, Fulana!".

```js
function limparNome() {
  campoNome.value = "";
  nomeAgora = "";
  mostrarNome();
}
window.addEventListener("pageshow", limparNome);
limparNome();
```
- `limparNome`: deixa o campo vazio, apaga o quadro branco e volta a saudação para "Que bom te ver.".
- `"pageshow"`: é o aviso de que **a página apareceu na tela**. Ele acontece também quando a pessoa usa o botão **"voltar" do navegador**. Nesses casos, alguns navegadores mostram a página **do jeito que estava**, com o nome ainda escrito. Ouvindo o `pageshow`, o app limpa o campo também nessa hora.
- O `limparNome();` sozinho, na última linha, limpa assim que o app abre.

### Testes
- Com um nome antigo guardado: o app abriu com o campo **vazio** e apagou o nome antigo.
- Digitei "Karla Souza": o Início mostrou "Karla!".
- Entrando de novo: campo **vazio**. Tocando em "Pular": "Que bom te ver.".
- Usando o "voltar" do navegador: campo **vazio**.
- Nenhum erro de JavaScript.

### O que aprendi
- **Guardar** no aparelho é bom para coisas **da pessoa dona do celular**. Num aparelho **compartilhado**, mostra os dados de quem veio antes.
- Variável comum = **quadro branco** (some ao fechar). `localStorage` = **armário** (fica).
- `autocomplete="off"` pede ao navegador para **não sugerir** o que já foi digitado antes.

---

## 16/12/2026 — A ficha também começa em branco para cada pessoa (decidido por mim)

### O problema
A ficha ficava **guardada no aparelho** (`localStorage`). Quem entrava depois no mesmo celular ou PC via a ficha de **outra pessoa**: nome, queixas, remédios...
**Decidi:** sempre que uma pessoa nova acessar, a ficha tem que estar **em branco**.

### Mudança de ideia (importante)
- Antes eu tinha decidido "a ficha fica salva só no celular" (ver o dia 16/12, "A ficha agora fica salva no celular").
- **Agora mudei:** a ficha **não fica mais guardada**. Os dados ficam **só enquanto a pessoa usa o app** e vão para o resumo (PDF e QR Code). Quem precisar de novo preenche de novo.
- Motivo: o app vai ser usado em aparelhos **compartilhados** (o PC da apresentação, o celular de um parente) e dado de saúde de uma pessoa **não pode aparecer** para outra.

### Onde mudou
- `js/ficha.js`:
  - **saíram** as funções `salvar()` e `carregar()` (as que usavam o `localStorage`);
  - **entrou** a função `limparFicha()`, que deixa tudo vazio;
  - o app **apaga** a ficha que a versão anterior tinha guardado nos aparelhos;
  - o recado do "Salvar ficha" virou **"Resumo pronto ✓"**;
  - a pergunta do "Apagar ficha" virou "Apagar tudo o que foi preenchido?".
- `js/nome.js`: o mesmo cuidado com o botão "voltar" do navegador.
- `app.html`:
  - o formulário ganhou `autocomplete="off"`, para o navegador **não sugerir** o que outra pessoa digitou;
  - a nota embaixo do botão virou "Nada fica guardado: quem entrar depois encontra a ficha em branco."

### Como funciona (JavaScript) — o pedaço novo do `js/ficha.js`
```js
try {
  localStorage.removeItem("souin-ficha");
} catch (erro) {
}
```
- **Tira** do "armário" do aparelho a ficha que a versão antiga guardou. O `try/catch` evita erro nos navegadores que não deixam usar o `localStorage`.

```js
function limparFicha() {
  ficha.reset();
  while (listaRemedios.children.length > 1) {
    listaRemedios.lastElementChild.remove();
  }
  contarPartes();
}
```
- `ficha.reset()`: o `reset` é uma ferramenta pronta dos formulários. Ela volta **todos os campos** para como estavam no HTML: vazios e desmarcados. É como **sacudir uma lousa mágica**.
- `while (...)`: o `while` quer dizer "**enquanto**". Enquanto a lista de remédios tiver **mais de uma linha** (`children.length > 1`), tira a **última** (`lastElementChild.remove()`). Para quando sobra só uma linha. É como tirar pratos de uma pilha até sobrar um.
- `contarPartes()`: atualiza a barrinha de progresso para "0 de 10 partes".

```js
window.addEventListener("pageshow", function (evento) {
  if (evento.persisted) limparFicha();
});
limparFicha();
```
- `limparFicha();` (sozinho, no fim): limpa assim que o app abre.
- `"pageshow"`: acontece quando a página aparece na tela. O `evento.persisted` é **verdadeiro** só quando a página voltou **pelo botão "voltar"** do navegador, que às vezes mostra a página **congelada**, do jeito que estava, com os dados de antes. Nesse caso, limpa também.
- **Erro que evitei:** na primeira versão, eu limpava em **todo** `pageshow`. Mas ele também acontece quando a página **termina de carregar** (depois das imagens e das fontes). Se a pessoa já tivesse começado a digitar, ia **perder** o que digitou. Com o `if (evento.persisted)`, só limpa no caso do "voltar".

### Testes
- Uma ficha antiga guardada no aparelho: o app abriu **vazio** e apagou a ficha antiga.
- Preenchi a "Pessoa Um" com 2 remédios e toquei em "Salvar ficha": abriu o resumo ("Resumo pronto ✓", "Pessoa Um, 33 anos").
- "Editar minha ficha" **na mesma visita**: os dados continuaram lá (para corrigir alguma coisa).
- **Nova pessoa abrindo o app:** ficha **vazia**, 1 linha de remédio, "0 de 10 partes".
- Botão "voltar" do navegador e recarregar a página: ficha **vazia**.
- Nada guardado no aparelho (`localStorage` vazio). Nenhum erro de JavaScript.
- Erro no meu teste (não no app): ir de `app.html` para `app.html#ficha` **só troca a tela**, não abre o app de novo. Para imitar uma pessoa nova, o teste teve que abrir uma página em branco no meio.

### O que aprendi
- Dado de saúde em aparelho **compartilhado** é perigoso: o mais seguro é **não guardar**.
- `reset()` limpa um formulário inteiro de uma vez.
- `while` = "enquanto": repete até a condição deixar de ser verdade.

---

## 16/12/2026 — Ligando os botões que não faziam nada (pedido meu)

### O que decidi
Primeiro **ligar os botões**; os **textos e a lógica da conversa** com a Annie ficam **por último**.

### O que estava solto e para onde foi
| Botão | Antes | Agora |
|---|---|---|
| Resultado → "Ver UBS perto de mim" | voltava ao Início | abre o **Mapa já filtrado em UBS** |
| Resultado → "Começar de novo" | voltava ao Início | abre a **conversa com a Annie** |
| Início → cartões **UBS** e **UPA 24h** ("Onde ser atendido") | não faziam nada | abrem o **Mapa filtrado** (UBS / UPA) |
| Início → cartão "Perto de você" (UBS Jardim das Flores) | Mapa | Mapa **filtrado em UBS** |
| Resumo → **"Ver no mapa"** (novo) | — | Mapa filtrado no tipo do lugar indicado (em casa: UBS) |
| Menu **Mapa** e atalho **Mapa** | Mapa | Mapa com **"Todas"** marcado |
| Conversa → **🔊 Ler tudo** | nada | o celular **lê a conversa em voz alta**; tocando de novo, para |
| Conversa → **🔊 Ouvir** | nada | lê **só aquele balão** |
| Conversa → **🎤** | nada | **ouve "sim" ou "não"** e toca na resposta certa |

- O cartão **"Em casa"** continua só informativo (não tem lugar para levar).
- Ainda falta: as duas respostas da conversa levam para o **mesmo** resultado ("Procure a UBS"). Isso entra quando eu arrumar a conversa.

### Onde mudou
- `js/ligacoes.js` (**arquivo novo**): o filtro do mapa e os botões de voz.
- `app.html`: os links ganharam `data-filtro="..."`, os cartões UBS e UPA viraram links (o mesmo truque do cartão da Emergência), entrou o link "Ver no mapa" no resumo e o `<script src="js/ligacoes.js">`.
- `css/app.css`: o microfone fica **vermelho e pulsando** enquanto ouve; o "Ler tudo" fica **aceso** enquanto lê; o contorno do cartão (quando se usa o teclado) usa a cor do próprio cartão.
- `js/resumo.js`: escolhe o filtro do "Ver no mapa".

### Como funciona (JavaScript) — `js/ligacoes.js`

#### 1. O mapa já filtrado
```js
document.addEventListener("click", function (evento) {
  var link = evento.target.closest("[data-filtro]");
  if (!link) return;
  var filtro = document.getElementById("filtro-" + link.dataset.filtro);
  if (filtro) filtro.checked = true;
});
```
- `document.addEventListener("click", ...)`: fica de olho em **todos os toques** da página (um "porteiro" só, em vez de um para cada botão).
- `evento.target`: **onde** a pessoa tocou (pode ser o texto ou o ícone de dentro do link).
- `.closest("[data-filtro]")`: sobe pelos "pais" até achar um elemento com `data-filtro`. É como perguntar "de quem é esta mão?" e subir até achar a pessoa.
- `if (!link) return;`: se o toque não foi num desses links, não faz nada.
- `link.dataset.filtro`: lê o `data-filtro` do HTML (por exemplo, `"ubs"`).
- `document.getElementById("filtro-" + ...)`: acha o botão redondo do filtro (`filtro-ubs`).
- `filtro.checked = true`: **marca** esse filtro. O CSS do mapa (que já existia) esconde as outras unidades sozinho.
- O próprio link (`href="#mapa"`) é quem troca de tela.

#### 2. Ler em voz alta
```js
var temVoz = "speechSynthesis" in window;
```
- `speechSynthesis` é a **voz do próprio celular** (a mesma dos leitores de tela). `"..." in window` pergunta se o navegador tem essa ferramenta.

```js
function falar(texto, aoTerminar) {
  if (!temVoz) { mostrarRecado("Este navegador não lê em voz alta."); return; }
  speechSynthesis.cancel();
  var fala = new SpeechSynthesisUtterance(texto);
  fala.lang = "pt-BR";
  fala.rate = 0.95;
  if (aoTerminar) fala.onend = aoTerminar;
  speechSynthesis.speak(fala);
}
```
- `speechSynthesis.cancel()`: **para** o que estava sendo falado antes (senão as falas se empilham).
- `new SpeechSynthesisUtterance(texto)`: cria uma "fala" com o texto. É como entregar um **bilhete** para alguém ler.
- `fala.lang = "pt-BR"`: para ler com **sotaque brasileiro**.
- `fala.rate = 0.95`: um pouquinho **mais devagar** que o normal.
- `fala.onend = aoTerminar`: quando terminar de falar, avisa (o "Ler tudo" usa isso para se apagar).
- `speechSynthesis.speak(fala)`: **fala**.

```js
function comPonto(frase) {
  return /[.?!]$/.test(frase) ? frase : frase + ".";
}
```
- `/[.?!]$/` é uma busca: "termina (`$`) com ponto, interrogação ou exclamação?". O `.test(frase)` responde sim ou não.
- Se já termina, deixa; se não, põe um ponto. O ponto faz a voz **pausar**.
- **Erro no caminho:** na primeira versão, a voz lia "atendimento?." e emendava a lista ("no peito Falta de ar"). Com o `comPonto` e lendo **cada item da lista** separado (`querySelectorAll("p, li")`), as pausas ficaram certas.

```js
function textoDoBalao(balao) {
  var copia = balao.cloneNode(true);
  copia.querySelectorAll("button").forEach(function (botao) { botao.remove(); });
  ...
}
```
- `cloneNode(true)`: faz uma **cópia** do balão (com tudo dentro). Mexo na cópia, e a tela não muda.
- Tira os botões da cópia, para a voz não ler "Ouvir".

#### 3. Responder falando (🎤)
```js
var Reconhecer = window.SpeechRecognition || window.webkitSpeechRecognition;
```
- É a ferramenta que **transforma voz em texto**. Cada navegador dá um nome diferente para ela, então pego o que existir. Alguns navegadores **não têm** (aí aparece o recado "Este navegador não ouve a voz. Toque na resposta.").

```js
ouvido.onresult = function (resultado) {
  var dito = resultado.results[0][0].transcript.toLowerCase();
  if (/\bsim\b/.test(dito)) {
    document.querySelector("#conversa .resposta--forte").click();
  } else if (/\bn[aã]o\b/.test(dito)) {
    document.querySelector("#conversa .resposta:not(.resposta--forte)").click();
  } else {
    mostrarRecado("Não entendi. Fale \"sim\" ou \"não\".");
  }
};
```
- `onresult`: acontece quando o celular **entendeu** o que a pessoa falou.
- `results[0][0].transcript`: o **texto** do que foi falado (o primeiro palpite).
- `/\bsim\b/`: procura a **palavra** "sim" sozinha. O `\b` é a "borda" da palavra: assim, "assim" **não** conta como "sim".
- `/\bn[aã]o\b/`: procura "não" **ou** "nao" (o `[aã]` aceita as duas letras).
- `.click()`: o código **toca no botão** como se fosse o dedo da pessoa.
- `onstart` e `onend`: ligam e desligam o microfone vermelho pulsando.

### Testes
- "Ver UBS perto de mim": mapa com só as 2 UBS. Menu Mapa: as 4 unidades. Cartão UPA: só a UPA. Cartão UBS (tocando em qualquer lugar do cartão) e "Perto de você": filtro UBS.
- "Começar de novo": abriu a conversa.
- Resumo de uma ficha com tosse forte (UPA): "Ver no mapa" abriu o mapa filtrado em UPA.
- 🔊 e 🎤: testei com uma **voz e um microfone de mentira** (no teste não dá para falar de verdade). "Ler tudo" leu a conversa com as pausas certas e se apagou no fim; "Ouvir" leu só o balão; falando "sim" e "não", tocou na resposta; falando "talvez", avisou "Não entendi"; sem microfone no navegador, avisou para tocar na resposta.
- Nenhum erro de JavaScript.

### O que aprendi
- Um "porteiro" só (`document.addEventListener("click")` + `closest`) serve para **vários** botões de uma vez.
- O navegador tem **voz** (`speechSynthesis`) e **ouvido** (`SpeechRecognition`) prontos, mas o ouvido **não existe em todos** os navegadores: sempre ter um plano B (tocar na resposta).
- `\b` numa busca = borda de palavra.

---

## 16/12/2026 — Mais unidades no mapa (ideia minha)

### O que mudou
O mapa tinha 4 unidades. Agora tem **8** (todas **fictícias**), com o pino no desenho e o cartão na lista:

| Unidade | Distância | Situação |
|---|---|---|
| UBS Jardim das Flores *(já tinha)* | 800 m | Tranquila |
| UBS Vila Nova *(já tinha)* | 1,6 km | Movimento médio |
| UPA 24h Centro *(já tinha)* | 2,3 km | Cheia, espera de 40 min |
| **UBS Parque das Árvores** | 2,4 km | Tranquila |
| **UBS Bela Vista** | 3,0 km | Aberta até 21h (horário estendido) |
| Hospital Municipal *(já tinha)* | 3,1 km | Só para emergências |
| **UPA 24h Zona Norte** | 4,2 km | Tranquila, espera de 15 min |
| **Hospital Infantil** | 5,5 km | Pronto-socorro para crianças, 24h |

### Onde mudou
- `app.html`:
  - 4 pinos novos no desenho do mapa (`<g class="pino pino--ubs">`...). Cada pino é um "pingo" (`path`) com uma bolinha (`circle`) no meio;
  - 4 cartões novos na lista;
  - a lista agora está em ordem do **mais perto para o mais longe**;
  - a descrição do mapa para leitores de tela conta quantas unidades tem.
- `css/base.css`: os pinos pulam **um depois do outro**. Cada pino precisa do seu atraso (`nth-of-type(5)` até `(8)`: 1,6 s, 2 s, 2,4 s e 2,8 s).

### Cuidado que tive
- O resumo pega a **primeira** unidade de cada tipo na lista (`querySelector` pega a primeira que achar). Por isso a lista tem que estar **em ordem de distância**: assim a primeira UBS é sempre a mais perto. Testei: dor no peito → Hospital Municipal; tosse forte → UPA 24h Centro; tosse moderada → UBS Jardim das Flores.
- No desenho, o pino do Hospital Infantil (5,5 km) tinha ficado **mais perto de "você"** que o do Hospital Municipal (3,1 km). Levei ele para a borda do mapa, para o desenho combinar com as distâncias.

### Testes
- Filtros: Todas = 8 unidades e 8 pinos acesos; UBS = 4; UPA = 2; Hospital = 2.
- Nada passa da largura da tela (390 px e 320 px). Nenhum erro.

### O que aprendi
- `nth-of-type(5)` = "o **quinto** elemento desse tipo". Serve para dar um jeito diferente a cada um da fila.
- A ordem do HTML importa quando o JavaScript pega "o primeiro".

---

## 16/12/2026 — A unidade do resumo é sorteada (decidido por mim)

### Por que mudei
Toda ficha dava a **mesma** unidade (por exemplo, sempre a "UBS Jardim das Flores"). Mas o Souin trabalha com **pessoas fictícias** e **lugares fictícios**, sem localização de verdade, então não dá para saber o que é mais perto de cada pessoa.
**Decidi:** a unidade é **sorteada** entre as do tipo certo.

### Como ficou
- O **tipo** de lugar continua vindo da ficha (UBS, UPA ou hospital, pela regra do "melhor lugar").
- A **unidade** é sorteada entre as unidades daquele tipo no mapa. Por exemplo, para UBS: Jardim das Flores, Vila Nova, Parque das Árvores ou Bela Vista.
- O sorteio vale a **visita inteira**: se a pessoa tocar em "Editar minha ficha" e salvar de novo, a unidade (e o QR Code) **não muda** à toa. Uma pessoa nova ganha um sorteio novo.
- **Cuidado que tive:** o **Hospital Infantil** só entra no sorteio para quem tem **menos de 14 anos**. Um adulto com dor no peito não pode ser mandado para um hospital de crianças. Para isso, o cartão dele no `app.html` ganhou `data-publico="crianca"`.
- A ordem da lista do mapa **não importa mais** para o resumo (antes ele pegava a primeira da lista).

### Onde mudou
- `js/resumo.js`: as funções novas `eCrianca()` e `sortearUnidade()`, usadas pela `lugarPelaFicha()`.
- `app.html`: o `data-publico="crianca"` no Hospital Infantil.

### Como funciona (JavaScript)
```js
var sorteadas = {};
```
- Uma "caixinha" vazia que guarda **o que já foi sorteado** nesta visita, por tipo. Fica só na memória da página (o "quadro branco"): quando a página fecha, ela some.

```js
function eCrianca() {
  var idade = parseInt(escrito("idade"), 10);
  return !isNaN(idade) && idade < 14;
}
```
- Lê a idade como número. É criança se a idade **foi escrita** (`!isNaN`) **e** (`&&`) é **menor que 14**. Sem idade, conta como adulto (o mais seguro: o Hospital Municipal atende todo mundo).

```js
function sortearUnidade(tipo) {
  var chave = tipo + (eCrianca() ? "-crianca" : "");
  if (!sorteadas[chave]) {
    var opcoes = Array.from(document.querySelectorAll("#mapa .unidade--" + tipo));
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
```
- `var chave = tipo + (...)`: o nome da gaveta na caixinha, por exemplo `"ubs"` ou `"hospital-crianca"`. Criança e adulto têm sorteios **separados** (se a pessoa mudar a idade, sorteia de novo).
- `if (!sorteadas[chave])`: "**ainda não** sorteei este tipo?". Só sorteia na primeira vez; depois devolve o mesmo.
- `Array.from(document.querySelectorAll(...))`: pega **todas** as unidades desse tipo no mapa e transforma numa lista de verdade (para poder usar o `filter`).
- `opcoes.filter(...)`: para adultos, a **peneira** tira as unidades com `data-publico="crianca"`.
- **O sorteio**, por partes:
  - `Math.random()`: um número "da sorte" entre **0** e **0,999...** (nunca chega a 1);
  - `* opcoes.length`: multiplica pela quantidade de opções. Com 4 UBS, dá um número entre 0 e 3,999...;
  - `Math.floor(...)`: **arredonda para baixo**: vira 0, 1, 2 ou 3, que são as posições da lista;
  - `opcoes[...]`: pega a unidade daquela posição.
  - É como **tirar um papelzinho de dentro de um chapéu**.

```js
ficha.addEventListener("reset", function () {
  sorteadas = {};
});
```
- **O erro que quase passou:** a "caixinha" `sorteadas` só ficava vazia quando a página **recarregava**. Mas uma pessoa nova também pode começar **sem recarregar**: quando alguém toca em "Apagar ficha", ou volta pelo botão "voltar" do navegador. Nesses casos, a pessoa nova ia herdar a unidade sorteada para a pessoa de antes.
- `ficha`: o formulário da ficha (ele foi criado no `ficha.js`, que roda antes do `resumo.js`, por isso dá para usar aqui).
- `.addEventListener("reset", ...)`: "fique de olho: quando a ficha for **zerada**, faça isto". Toda vez que a ficha é limpa, a função `limparFicha()` do `ficha.js` chama `ficha.reset()`, e esse `reset()` dispara o aviso `"reset"`.
- `sorteadas = {};`: troca a caixinha cheia por uma **caixinha vazia nova**. No próximo resumo, o sorteio acontece de novo.
- O caminho: "Apagar ficha" → `limparFicha()` → `ficha.reset()` → aviso `"reset"` → caixinha esvaziada → sorteio novo.
- Comparação: é como **devolver os papelzinhos ao chapéu** quando entra outra pessoa na fila.

### Testes
- Ficha zerada: o sorteio recomeça (testado com um mapa de mentira: adulto só recebeu o hospital de adultos; criança recebeu os dois hospitais; sem zerar, a mesma UBS 50 de 50 vezes).
- 400 sorteios para cada tipo: as 4 UBS saíram cerca de **100 vezes cada**; as 2 UPAs, cerca de **200 vezes cada**. Sorteio **justo**.
- Adulto (ou sem idade) com dor no peito: **sempre** Hospital Municipal (400 de 400).
- Criança de 8 anos: Hospital Infantil ou Hospital Municipal.
- Editar a ficha e salvar de novo: a **mesma** unidade e o **mesmo** QR Code.
- "Em casa": nenhuma unidade. Nenhum erro.
- No primeiro teste, com só 12 pessoas, a UBS Jardim das Flores não saiu nenhuma vez. Era **azar** do sorteio (acontece em cerca de 3 de cada 100 vezes): com 400 sorteios, ela saiu 97 vezes.

### O que aprendi
- `Math.floor(Math.random() * quantidade)` sorteia uma posição de uma lista.
- Com poucos sorteios, a sorte engana; para saber se é justo, é preciso **muitos** sorteios.
- Sorteio também precisa de **regras de cuidado** (criança × adulto).
- Tudo o que é "da pessoa" precisa ser **zerado junto** quando chega outra pessoa: não só a ficha e o nome, mas também o sorteio.
- `form.reset()` dispara um aviso `"reset"` que outros arquivos podem escutar.

---

## 16/12/2026 — "Sim, tem alguma dessas" agora leva ao 192 (pedido meu)

### Por que mudei
Na conversa com a Annie, os dois botões ("Sim, tem alguma dessas" e "Não, nenhuma dessas") levavam para a **mesma** tela: "Procure a UBS". Era o erro mais perigoso do app: quem tem dor no peito ou desmaio precisa de **emergência**, e não de consulta na UBS.

### Como ficou
- Tela nova de resultado: **"Ligue 192 agora"**, na cor vermelha de emergência e com a Annie com cara de atenta.
- "O que fazer": ligar 192 (SAMU) ou ir direto ao pronto-socorro; não dirigir passando mal; esperar em local seguro, sem comer nem beber. (São os mesmos textos que já existiam no roteiro `js/perguntas.js`.)
- Botões: **"Ligar para o SAMU (192)"** (vermelho, liga direto no celular), **"Ver hospitais perto de mim"** (abre o mapa já filtrado em Hospital) e "Começar de novo".
- "Não, nenhuma dessas" continua levando para "Procure a UBS".
- O microfone também ficou certo sem mexer nele: quando a pessoa **fala** "sim", o app toca no botão "Sim", que agora vai para a emergência.

### Onde mudou
- `app.html`: o link do botão "Sim" trocou de `href="#resultado"` para `href="#emergencia"`, e a tela nova `<section id="emergencia">` entrou logo depois da tela da UBS.
- **Não precisei de JavaScript.** As telas do app funcionam pelo **endereço**: o `#` no fim do link diz qual tela aparece (o CSS mostra só a tela cujo `id` é igual ao que vem depois do `#`). Então bastou criar uma tela com `id="emergencia"` e apontar o botão para `#emergencia`. É como trocar a **placa** de uma porta: o corredor é o mesmo, só muda o quarto onde você entra.
- `tel:192` dentro de um link faz o celular **abrir o discador** já com o 192.

### Testes
- Abri `app.html#emergencia` e `app.html#resultado` num navegador sem janela e tirei foto das duas telas: a de emergência em vermelho, a da UBS igual a antes.
- O primeiro título, "Emergência agora: ligue 192", quebrava a linha no meio ("ligue / 192"). Troquei por **"Ligue 192 agora"**, mais curto e mais direto.

### O que aprendi
- Num app de saúde, o caminho mais grave é o que mais precisa estar certo: errar para o lado "leve" é perigoso.
- Às vezes a correção é só um link e um pedaço de HTML, sem JavaScript.

---

## 16/12/2026 — A conversa com a Annie virou o destaque do início (ideia minha)

### Por que mudei (decidido por mim)
O foco principal do Souin é a **Annie** e a conversa com ela. Mas, na tela inicial, a conversa estava "escondida" no meio de muita coisa:
- os atalhos **"Minha ficha"** e **"Mapa"** repetiam o que **já existe no menu de baixo**;
- o **"Onde ser atendido"** (Em casa, UBS, UPA 24h, Emergência) não mudava nada na vida da pessoa: os cartões só levavam ao mapa, e o 192 já está no botão vermelho do topo.

### Como ficou
- Topo igual: logo **Souin**, botão **192**, "Boa noite!" e "Que bom te ver."
- Logo abaixo, o **cartão da Annie, grande e centralizado**: a Annie maior (112 px em vez de 64 px), a pergunta **"Como você está se sentindo hoje?"** em letra maior, um convite novo ("Me conte o que você sente. Eu te ajudo a achar o lugar certo para ser atendido.") e o botão **"Conversar com a Annie"** mais alto, com o microfone ao lado.
- Saíram: os atalhos (Minha ficha e Mapa) e o "Onde ser atendido".
- **Ficou por enquanto:** o "Perto de você" (decidir depois se tiro).

### Onde mudou
- `app.html`: tirei os blocos `atalhos` e `lugares` da tela `#inicio`; o cartão `annie-chama` ganhou a frase de convite e a classe nova `annie-chama__avatar`.
- `css/app.css`: o cartão da Annie passou de "Annie ao lado do balão" (`display: flex`) para "tudo empilhado e centralizado" (`display: grid` + `justify-items: center` + `text-align: center`). Apaguei os estilos `.atalho...` e `.lugar...`, que não eram mais usados.
- Sem JavaScript nesta mudança.

### Testes
- Fotos da tela inicial antes e depois, no navegador sem janela.
- **Erro no caminho:** com a janela de 390 px e de 320 px, as fotos saíam **cortadas na direita**. Não era o app: esse navegador sem janela não aceita janela tão estreita e corta a foto. Com a janela de 520 px, a tela apareceu inteira e certa.

### O que aprendi
- Menos coisas na tela = o principal aparece mais. Se uma coisa já existe no menu, não precisa repetir.
- `display: flex` põe as coisas **lado a lado**; `display: grid` com uma coluna só põe uma **embaixo da outra**.
- Quando apago um pedaço do HTML, apago também o CSS dele, para não sobrar "lixo".

---

## 16/12/2026 — Início só com a conversa (decidido por mim)

### Por que mudei
- **Não gostei** do cartão branco **cobrindo** o verde do topo: parecia que um estava em cima do outro.
- Quero que, ao abrir o app, a pessoa veja **só a conversa com a Annie**.

### Como ficou
- O cartão da Annie agora fica **abaixo** do verde, com um espaço entre os dois.
- **Saiu** o "Perto de você" (a UBS Jardim das Flores e a nota "Unidade fictícia") do início. O mapa continua no menu de baixo.
- **Saiu** do início o aviso "Este app orienta, mas não substitui um profissional de saúde". **Ele continua nas outras telas** (resultado, ficha, mapa...), porque o aviso é um só para o app inteiro: escondi só no início.

### Onde mudou
- `app.html`: tirei o bloco "Perto de você" da tela `#inicio`.
- `css/app.css`:
  - `.inicio__corpo`: era `margin-top: -36px` e virou `margin-top: 22px`. Margem **negativa** "puxa" a coisa para cima, por cima da de cima; foi isso que fazia o branco cobrir o verde. Margem positiva **empurra para baixo** e deixa um espaço.
  - `.inicio__topo`: o espaço embaixo do verde diminuiu (de 58px para 34px), porque não precisa mais sobrar lugar para o cartão "subir".
  - Regra nova: `body:has(.tela--inicio:target) .aviso { display: none; }`. Em português: "se a tela aberta agora é o início, esconda o aviso". O `:has(...)` pergunta "a página **tem** isso?"; o `:target` é a tela que está no endereço (o `#inicio`); `display: none` esconde.
  - Apaguei o estilo `.secao-titulo`, que não era mais usado.
- Sem JavaScript nesta mudança.

### Testes
- Foto da tela inicial: só o topo verde, o cartão da Annie abaixo dele e o menu. Sem aviso e sem "Perto de você".

### O que aprendi
- `margin-top` negativo faz um elemento **subir por cima** do outro.
- Com `:has()` dá para mudar uma parte da página conforme a tela que está aberta.

---

## 16/12/2026 — Pasta de esboços para os slides (pedido meu)

### O que fiz
- Criei a pasta `docs/esbocos/` com **fotos das telas** de cada mudança de hoje, para usar nos slides da apresentação. A lista de qual foto é qual está em `docs/esbocos/LEIA-ME.md`.
- Tem "antes e depois": o início antes e depois, e o "Sim" da conversa antes (ia para a UBS) e depois (vai para o 192).

### Como as fotos foram feitas
- As fotos de "antes" vieram das **versões antigas salvas no git**: cada commit guarda uma "foto" do projeto inteiro, então dá para abrir o app como ele era naquele momento.
- **Erro no caminho:** as primeiras fotos que tirei hoje (para conferir as mudanças) estavam numa **pasta temporária**, fora do projeto, e várias saíram **cortadas na direita**. Por isso refiz todas em tamanho inteiro antes de guardar.

### O que aprendi
- O git não serve só para guardar: dá para **voltar no tempo** e ver o app como era, ótimo para mostrar a evolução numa apresentação.

---

## 16/12/2026 — Fotos de como o app está agora (pedido meu)

- Tirei fotos das **8 telas principais** como estão depois de todas as mudanças de hoje: boas-vindas, início, conversa, os dois resultados (192 e UBS), ficha, mapa e resumo.
- Estão em `docs/esbocos/` (números 08 a 15, com "atual" no nome) e numa cópia na **Área de Trabalho**, na pasta "Souin - esbocos", para montar os slides.
- A foto do resumo saiu com a ficha **vazia** (aviso "Sua ficha está vazia"). Se eu quiser mostrar o resumo cheio nos slides, preciso preencher a ficha antes da foto.

---

## 16/12/2026 — Tirei a frase "não substitui um profissional de saúde" do app (decidido por mim)

### O que mudou
- A frase "Este app orienta, mas não substitui um profissional de saúde." **saiu de todas as telas do app**.
- Ela **continua** no `README.md` e no site de apresentação (`index.html`), que não são o app.

### Onde mudou
- `app.html`: apaguei o `<p class="aviso">` do fim da página.
- `css/app.css`: apaguei o estilo `.aviso` e as regras que escondiam o aviso em algumas telas (não tem mais o que esconder).
- Refiz as fotos 10, 11 e 12 de `docs/esbocos/` (e a cópia da Área de Trabalho), que ainda mostravam a frase.

### Erro no caminho
- Meu primeiro jeito de apagar o estilo falhou duas vezes: eu procurava o texto do `.aviso` **com uma linha em branco depois**, mas ele era o **último** pedaço do arquivo, sem nada depois. Quando a busca não acha o texto **exatamente** igual, a troca não acontece.

---

## 16/12/2026 — Fotos na minha pasta de esboços (pedido meu)

- Eu já tinha uma pasta de esboços: **Área de Trabalho > Hackathon Saúde > Esboços**, com os esboços 1 a 10.
- As fotos novas entraram lá **seguindo o meu jeito de dar nome**: `esboco-11-...` até `esboco-25-...`. Nenhuma foto antiga foi trocada.
- A pasta repetida "Souin - esbocos" da Área de Trabalho foi apagada. As fotos também continuam em `docs/esbocos/` no projeto.

---

## 16/12/2026 — Tirei a frase "Nada fica guardado" da ficha (decidido por mim)

- No fim da **Minha ficha**, saiu a frase "Nada fica guardado: quem entrar depois encontra a ficha em branco."
- O botão **"Apagar ficha"** continua lá, sozinho e centralizado.
- **Onde:** `app.html`, dentro do `<p class="ficha__nota">`.
- A ficha **continua** começando em branco para cada pessoa; só o texto que explicava isso saiu.
- As frases parecidas do **resumo** ("Nada fica guardado em servidor...") e do **PDF** ficaram, porque falam de outra coisa (o QR Code).

---

## 16/12/2026 — Histórico de atendimentos (ideia minha)

### Por que fiz
Para a pessoa **mostrar ao profissional os atendimentos anteriores** e **acompanhar** a própria saúde. Cada resumo que ela leva para a UBS, a UPA ou o hospital agora fica guardado no app.

### Como eu quis (decidido por mim)
- Na **Minha ficha**: **Salvar ficha**, **Ver histórico de atendimentos** e **Apagar ficha**.
- Na lista do histórico: **só a data e a unidade** (ex.: "16/12/2026 · UBS Vila Nova").
- Ao abrir um item: **tudo completo**, como no dia: o lugar, o **QR Code**, o que a pessoa sentia e o PDF.
- **Editar e salvar de novo no mesmo atendimento só atualiza, não duplica.** Uma ficha nova só começa quando a pessoa começa uma ficha nova.

### Decisões que também ficaram
- O histórico fica guardado **só neste celular** (`localStorage`), sem servidor e sem login. A ficha continua começando em branco.
- **Ficha vazia não entra** no histórico (seria um atendimento sem nada).
- No atendimento antigo: o subtítulo vira "Atendimento de 16/12/2026, 23:36", o rótulo vira "Lugar indicado", some o "Editar minha ficha" (a ficha de agora é outra) e a seta volta para o histórico.
- Botão **"Apagar histórico"**, que pergunta antes de apagar.
- Escolhemos entre 2 jeitos: **(A)** reabrir a própria tela de Resumo com os dados guardados, ou **(B)** abrir direto a página do PDF. Escolhi a **A**: funciona sem internet e mostra o QR Code grande na tela.
- O desenho está em `docs/historico-atendimentos-design.md` e o plano em `docs/historico-atendimentos-plano.md`.

### Onde mudou
- `js/historico.js` (**arquivo novo**): guarda, lê e apaga o histórico, e monta a lista.
- `js/resumo.js`: salva o atendimento quando monta o resumo e sabe mostrar um atendimento antigo.
- `app.html`: o botão "Ver histórico de atendimentos" na ficha, a tela nova `#historico` e o `<script src="js/historico.js">`.
- `css/app.css`: o estilo da tela do histórico.
- `js/ficha.js`: só um comentário que estava desatualizado.

### Como funciona (JavaScript)

**Imagine uma gaveta no celular.** O `localStorage` é uma gaveta do navegador onde dá para guardar **texto** com uma etiqueta. Ela continua lá mesmo depois de fechar o app. A etiqueta da nossa gaveta é `"souin-historico"`.

#### 1. Ler a gaveta
```js
var CHAVE_HISTORICO = "souin-historico";

function lerHistorico() {
  try {
    var lista = JSON.parse(localStorage.getItem(CHAVE_HISTORICO) || "[]");
    return Array.isArray(lista) ? lista : [];
  } catch (erro) {
    return [];
  }
}
```
- `var CHAVE_HISTORICO = "souin-historico";`: guarda o nome da etiqueta numa "caixinha" (variável), para não escrever o nome errado em algum lugar.
- `function lerHistorico() { ... }`: uma **receita** com nome. Quem chamar `lerHistorico()` recebe a lista de atendimentos.
- `try { ... } catch (erro) { ... }`: "**tente** fazer isto; se **der erro**, faça aquilo". É como tentar abrir a gaveta: se ela estiver emperrada (navegador que bloqueia, ou papel rasgado lá dentro), em vez de o app travar, a gente devolve uma lista vazia.
- `localStorage.getItem(CHAVE_HISTORICO)`: abre a gaveta e pega o texto com aquela etiqueta. Se a gaveta estiver vazia, vem `null` (nada).
- `|| "[]"`: o `||` quer dizer "**ou então**". Se veio nada, usa `"[]"`, que é o texto de uma lista vazia.
- `JSON.parse(...)`: a gaveta só guarda **texto**. O `JSON.parse` transforma esse texto de volta numa **lista de verdade**. É como desdobrar uma carta.
- `Array.isArray(lista) ? lista : []`: "isto **é uma lista**? Se sim (`?`), devolve ela; se não (`:`), devolve uma lista vazia". Proteção caso tenha algo estranho guardado.

#### 2. Escrever na gaveta
```js
function gravarHistorico(lista) {
  try {
    localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(lista));
  } catch (erro) {
  }
}
```
- `JSON.stringify(lista)`: o contrário do `parse`. **Dobra** a lista e vira texto, para caber na gaveta.
- `localStorage.setItem(etiqueta, texto)`: guarda o texto na gaveta com a etiqueta (se já tinha, troca pelo novo).
- O `catch` vazio: se não der para guardar, o app segue funcionando; só o histórico não fica.

#### 3. Salvar um atendimento (atualizar ou criar)
```js
function salvarNoHistorico(id, dados) {
  var lista = lerHistorico();
  var achado = lista.find(function (item) { return item.id === id; });
  if (achado) {
    achado.dados = dados;
  } else {
    lista.unshift({ id: id, dados: dados });
  }
  gravarHistorico(lista);
}
```
- Cada atendimento tem um **`id`**, que é como o **número de uma senha** de atendimento: identifica aquele atendimento e nenhum outro.
- `lista.find(...)`: procura na lista o **primeiro** item cujo `id` é igual (`===`) ao que recebemos. Se não acha, devolve `undefined` (nada).
- `if (achado) { achado.dados = dados; }`: **achou** o mesmo atendimento? Então só **troca os dados** por os novos. É aqui que "editar não duplica".
- `else { lista.unshift(...) }`: **não achou**? Então é atendimento novo. O `unshift` coloca no **começo** da lista, por isso o mais novo aparece primeiro.
- `{ id: id, dados: dados }`: um "pacotinho" com duas gavetinhas: a senha e os dados do resumo.
- `gravarHistorico(lista)`: guarda a lista atualizada na gaveta.

#### 4. A "senha" de cada atendimento
```js
function novoIdAtendimento() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
```
- `Date.now()`: o número de milissegundos desde 1970: muda a cada instante.
- `.toString(36)`: escreve esse número usando letras e números (fica mais curto).
- `Math.random().toString(36).slice(2, 7)`: mais 5 letrinhas sorteadas, para nunca repetir.
- O resultado é algo como `"lz3k9ab12c"`.

#### 5. Quando começa um atendimento novo (`resumo.js`)
```js
ficha.addEventListener("reset", function () {
  sorteadas = {};
  idAtendimento = null;
});
```
- Quando a ficha é **zerada** (ao abrir o app, pelo "voltar" ou em "Apagar ficha"), a senha volta a ser `null` (nenhuma). O próximo resumo ganha uma senha nova = **atendimento novo**.

```js
if (!fichaVazia) {
  if (!idAtendimento) idAtendimento = novoIdAtendimento();
  salvarNoHistorico(idAtendimento, dados);
}
```
- `if (!fichaVazia)`: o `!` quer dizer "**não**". "Se a ficha **não** está vazia...".
- `if (!idAtendimento) idAtendimento = novoIdAtendimento();`: "se **ainda não tem** senha, pegue uma". Na 2ª vez que salva a mesma ficha, a senha já existe, então ela **continua a mesma**.
- `salvarNoHistorico(idAtendimento, dados);`: com a mesma senha, o passo 3 **atualiza**; com senha nova, **cria**.

#### 6. Abrir um atendimento antigo
```js
var guardadoParaAbrir = null;

function abrirDoHistorico(dados) {
  guardadoParaAbrir = dados;
  if (location.hash === "#resumo") montarResumo();
  else location.hash = "#resumo";
}
```
- `guardadoParaAbrir`: um **bilhete** que diz "da próxima vez que montar o resumo, use **estes** dados antigos".
- `location.hash = "#resumo"`: muda o fim do endereço para `#resumo`, e o app mostra a tela do resumo.

```js
var antigo = guardadoParaAbrir !== null;
if (antigo) {
  dados = guardadoParaAbrir;
  guardadoParaAbrir = null;
  fichaVazia = false;
} else {
  ... lê a ficha de agora e salva no histórico ...
}
mostrarModo(antigo, dados.data);
```
- `antigo` é **verdadeiro** se tem bilhete (`!==` quer dizer "é diferente de").
- Se tem: usa os dados do bilhete e **rasga o bilhete** (`= null`). Isso é importante: se a pessoa depois salvar a ficha de agora, o resumo novo aparece, e não o antigo.
- `mostrarModo(...)`: troca os textos ("Atendimento de..." / "Lugar indicado"), esconde o "Editar minha ficha" e faz a seta voltar para o histórico.

#### 7. Montar a lista na tela (`historico.js`)
```js
lista.forEach(function (item) {
  var botao = document.createElement("button");
  ...
  data.textContent = soData(item.dados.data);
  lugar.textContent = ondeFoi(item.dados.lugar);
  botao.addEventListener("click", function () {
    abrirDoHistorico(item.dados);
  });
  ...
});
```
- `forEach`: "**para cada** atendimento da lista, faça isto". Como passar por cada papel de uma pasta.
- `document.createElement("button")`: **cria um botão novo** do zero, só com JavaScript.
- `soData(...)`: de `"16/12/2026, 23:36"` pega só a parte antes da vírgula: `"16/12/2026"`.
- `ondeFoi(...)`: de `"UBS Vila Nova · 1,6 km · ..."` pega só o nome. Se não tem unidade (cuidar em casa), mostra o lugar indicado.
- `textContent` (e não `innerHTML`): coloca o texto **como texto**, nunca como código. É mais seguro.
- `addEventListener("click", ...)`: "quando tocar neste botão, abra **este** atendimento".
- O caminho todo: abrir a tela `#historico` → `montarHistorico()` lê a gaveta → cria um botão para cada atendimento → tocar num botão → `abrirDoHistorico` deixa o bilhete → vai para `#resumo` → o resumo lê o bilhete e mostra tudo, com o QR Code.

### Testes
- **Teste da gaveta** (node, com uma gaveta de mentira): guardar 2 → lê 2, o mais novo primeiro; salvar de novo com a mesma senha → continua 2, com os dados novos; apagar → 0; gaveta com papel rasgado ou bloqueada → lista vazia, sem quebrar.
- **Teste no navegador** (o Edge comandado por um script, como se fosse uma pessoa, na largura de celular de 390 px), 18 conferências, todas certas:
  - ficha vazia não entra; 1ª ficha entra; editar e salvar **não duplica** e atualiza;
  - "Apagar ficha" + nova ficha = 2º atendimento; a lista mostra 2;
  - abrir um antigo mostra a data, o QR Code e o que a pessoa sentia, sem "Editar minha ficha", e a seta volta ao histórico;
  - depois, salvar a ficha de agora mostra o resumo **de agora**, sem duplicar;
  - "Apagar histórico" esvazia e mostra a mensagem de vazio; itens estragados não quebram a tela.
- Fotos em `docs/esbocos/` (16 a 19) e na pasta Esboços da Área de Trabalho (`esboco-26` a `esboco-29`).

### O que aprendi
- `localStorage` guarda **só texto**: `JSON.stringify` dobra a lista em texto; `JSON.parse` desdobra de volta.
- Uma **senha (`id`)** por atendimento é o que permite **atualizar em vez de duplicar**.
- `try/catch` evita que o app trave quando algo dá errado.
- Um "bilhete" que a gente **rasga depois de usar** evita mostrar a coisa errada depois.
- Antes, eu tinha decidido que **nada** ficava no celular. Agora a **ficha** continua não ficando, mas o **histórico** fica. Isso muda a frase da apresentação: "seus atendimentos ficam só no seu celular, nunca num servidor".

---

## 16/12/2026 — Tirei a frase do servidor da tela de Resumo (decidido por mim)

- No fim da tela **Resumo para a unidade**, saiu a frase "Nada fica guardado em servidor: os dados vão só dentro do link do QR Code, e o PDF é montado no celular de quem lê."
- **Onde:** `app.html`, o `<p class="ficticio resumo__nota">` foi apagado (não tinha estilo próprio no CSS).
- Frases parecidas continuam no **PDF** (`pdf.html`) e no **site de apresentação** (`index.html`).
- **Para a gente saber (pedido meu):** a informação saiu da tela, mas foi para o `README.md`, numa parte nova chamada **"Onde ficam os dados"**: nada em servidor, a ficha não fica guardada, o QR Code leva os dados dentro do link, o PDF é montado no celular de quem lê, e o histórico fica só no celular da pessoa.

---

## 16/12/2026 — Bug: a UBS mudava depois de "atualizar" (achado por mim)

### O bug
Eu gerei a minha ficha com uma UBS e, depois de **atualizar**, a UBS do resumo era **outra**. Não pode: se gerei com uma UBS, ela tem que ficar.

### Investigando (antes de mexer em qualquer coisa)
- Primeiro testei **editar a ficha e salvar de novo** de 11 jeitos (mudar queixa, nome, idade, "Editar minha ficha"...). A UBS **ficou a mesma** em todos. Então não era isso.
- Depois testei **atualizar a página** (o F5 do computador, ou puxar a tela para baixo no celular) com o resumo aberto. **Aí sim**: a cada atualizada, vinha outra UBS (Jardim das Flores → Vila Nova → Parque das Árvores), e ainda aparecia o aviso "Sua ficha está vazia".

### A causa
1. Atualizar a página = **entrar de novo** no app.
2. Como eu decidi, cada entrada começa com a **ficha em branco**, e isso também zera o sorteio.
3. Mas o endereço continua em `#resumo`, então o app montava um resumo **novo**, com a ficha vazia e um **sorteio novo**.
- O resumo que eu tinha gerado **não se perdia**: ele estava certo no histórico. O erro era só o que aparecia na tela.

### A correção
O app agora **lembra o resumo que está na tela** enquanto a aba estiver aberta. Se atualizar a página no resumo, ele mostra **o mesmo** de novo (mesma UBS, mesmo QR Code). A ficha continua começando em branco.

### Onde mudou
- `js/resumo.js`: as funções novas `lembrarResumoNaTela()` e `resumoLembrado()`, e duas linhas que usam elas.

### Como funciona (JavaScript)
**`sessionStorage` x `localStorage`:** os dois são "gavetas" do navegador que guardam texto.
- `localStorage` (a do histórico) é uma **gaveta de casa**: fica lá até alguém apagar.
- `sessionStorage` é uma **gaveta de mesa de restaurante**: vale **enquanto você está sentado** (a aba aberta). Atualizar a página não esvazia; **fechar a aba** esvazia. Perfeito para "lembrar o que está na tela agora".

```js
var CHAVE_RESUMO_NA_TELA = "souin-resumo-na-tela";
```
- A etiqueta da gaveta.

```js
function lembrarResumoNaTela(dados) {
  try {
    if (dados) sessionStorage.setItem(CHAVE_RESUMO_NA_TELA, JSON.stringify(dados));
    else sessionStorage.removeItem(CHAVE_RESUMO_NA_TELA);
  } catch (erro) {
  }
}
```
- `if (dados)`: "**se** recebi um resumo...". Então `setItem` guarda ele na gaveta (o `JSON.stringify` dobra o resumo em texto).
- `else ... removeItem(...)`: "**se não** (recebi `null`)": esvazia a gaveta. Isso acontece quando o resumo é de uma ficha **vazia**: não tem nada para lembrar.
- `try/catch`: se o navegador não deixar usar a gaveta, o app segue sem lembrar, sem travar.

```js
function resumoLembrado() {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE_RESUMO_NA_TELA));
  } catch (erro) {
    return null;
  }
}
```
- Abre a gaveta e **desdobra** o texto de volta em resumo (`JSON.parse`). Se a gaveta está vazia, vem `null` (nada).

```js
mostrarModo(antigo, dados.data);
lembrarResumoNaTela(fichaVazia ? null : dados);
```
- Toda vez que um resumo aparece na tela, ele é lembrado. O `? :` é um "se/senão" curtinho: "a ficha está vazia? Então lembre `null` (nada); se não, lembre os `dados`".

```js
if (location.hash === "#resumo") guardadoParaAbrir = resumoLembrado();
aoTrocarTela();
```
- Isto roda **quando a página abre** (inclusive ao atualizar).
- "Se a página abriu **já no resumo**, pegue o resumo lembrado e deixe o **bilhete** `guardadoParaAbrir`". É o mesmo bilhete do histórico: o resumo usa esses dados em vez de montar um novo da ficha vazia.
- O caminho: atualizar → página abre em `#resumo` → `resumoLembrado()` pega o resumo da gaveta → vira bilhete → `aoTrocarTela()` → `montarResumo()` lê o bilhete → mostra a **mesma UBS e o mesmo QR**.
- Como a ficha está em branco depois de atualizar, o resumo volta no jeito de "atendimento" (com a data, sem "Editar minha ficha").

### Testes
- Teste novo no navegador: gerei a ficha e atualizei a página 3 vezes: **a mesma UBS e o mesmo QR Code** nas 3. O histórico continuou com 1 item. A ficha continuou em branco.
- Ficha vazia de propósito → atualizar **não** traz um resumo antigo de volta.
- Rodei de novo os testes de antes: os 18 do histórico, os 11 jeitos de editar e o teste da gaveta. Tudo certo.
- **Antes de corrigir**, o teste novo **falhou** (outra UBS a cada atualizada). Isso prova que ele pega o bug.

### O que aprendi
- **Investigar antes de consertar:** eu achava que era "editar a ficha", mas era "atualizar a página". Se eu tivesse mexido no sorteio, não teria resolvido nada.
- `sessionStorage` lembra só enquanto a aba está aberta; `localStorage` lembra para sempre.
- Uma decisão (a ficha em branco a cada entrada) pode criar um efeito que a gente não esperava em outra tela.

---

## 16/12/2026 — Fotos das telas novas (pedido meu)

- 4 fotos novas para os slides, com uma **ficha fictícia** (Maria da Silva, 68 anos): o resumo preenchido, o resumo da **página inteira**, o resumo **depois de atualizar** (mesma UBS) e o **histórico com 3 atendimentos** (hospital, UPA e UBS, cada um com a sua cor).
- Estão em `docs/esbocos/` (20 a 23) e na pasta **Esboços** da Área de Trabalho (`esboco-30` a `esboco-33`).
- **Erro no caminho:** na foto da página inteira, o **menu de baixo** apareceu **no meio** da imagem (ele fica "grudado" na tela). Refiz escondendo o menu só durante a foto.

---

## 17/12/2026 — A conversa com a Annie virou de verdade (ideia minha)

### O que eu queria (decidido por mim)
- A conversa tem que ser **de verdade**: cada resposta leva a uma pergunta nova.
- No fim, a Annie **indica o melhor lugar** e **a ficha já sai pronta** com o que a pessoa contou. Quem não preencher a ficha à mão tem a ficha feita pela conversa.
- **Escolhi a forma A:** a conversa faz as perguntas **que a ficha precisa**, e **uma regra só** (a da ficha) escolhe o lugar. Assim a pessoa **nunca** recebe duas respostas diferentes (a Annie dizer UPA e o QR Code dizer UBS).
- Desenho em `docs/conversa-annie-design.md` e plano em `docs/conversa-annie-plano.md`.

### Como ficou
- **O caminho:** "O que te traz aqui?" → para quem é → (nome da outra pessoa, se for o caso; pode pular) → idade → sinais de alerta → o que sente (tocar em várias queixas e em **Pronto**) → desde quando → força → melhorando/igual/piorando.
- **No fim:** a Annie fala o lugar e a unidade ("Pelo que você me contou: Procure a UBS. Indico a UBS Bela Vista.") e mostra **Ver meu resumo com QR Code**, **Completar minha ficha** e **Começar de novo**. O resumo entra no **histórico** como sempre.
- **Sinal de alerta:** vai direto para **"Ligue 192 agora"**, que ganhou o botão **"Ver meu resumo para levar"**.
- **Saúde mental:** continua na conversa, com o **CVV 188**, o **192** e o **CAPS**, sem mexer na ficha.
- **Voltar** (a seta do topo) desfaz a última resposta. Abrir a conversa de novo recomeça.
- A barra mostra "Pergunta X de 8" de verdade.
- **Para outra pessoa:** o resumo usa o nome **dela** (ou fica sem nome), e **não** o nome de quem abriu o app.
- **A ficha agora tem 5 sinais de alerta:** "Dor no peito", "Falta de ar" e os novos "Desmaio ou confusão", "Rosto torto ou fala enrolada" e "Sangramento que não para". Todos mostram o aviso vermelho.
- Saiu a tela fixa "Procure a UBS" (a de mentirinha).
- 🔊 e 🎤 funcionam com a conversa nova: o 🎤 só responde **sim/não** nas perguntas de sim/não; nas outras, avisa para tocar na resposta. **Ainda falta testar no celular de verdade (amanhã).**

### Onde mudou
- `js/conversa.js` (**arquivo novo**): o roteiro e a montagem dos balões.
- `app.html`: o chat começa vazio (o JS preenche), as 3 queixas de alerta novas, o botão "Ver meu resumo para levar", e saiu a tela `#resultado`.
- `css/app.css`: saíram as animações fixas do exemplo; entraram o balão novo animado, os "chips" das queixas e o campo de digitar.
- `js/resumo.js`: `ALERTAS` com os 5, e a função nova `nomeDoPaciente()`.
- `js/ligacoes.js`: "Ouvir" e 🎤 funcionando com os balões criados pelo JS.

### Como funciona (JavaScript)

#### 1. O roteiro é um "mapa de perguntas"
```js
var PASSOS = {
  quem: {
    fala: "Para quem é o atendimento?",
    opcoes: [
      { texto: "Para mim", valor: "mim", vai: "idade" },
      { texto: "Para outra pessoa", valor: "outra", vai: "nome_outro" }
    ]
  },
  ...
};
```
- `PASSOS` é um **caderno** em que cada página tem um nome (`quem`, `idade`, `alerta`...).
- `fala`: o que a Annie pergunta.
- `opcoes`: os botões de resposta. Cada um tem o `texto` (o que aparece), o `valor` (o que o app guarda) e **para onde vai**: `vai: "idade"` = "a próxima página é a `idade`".
- Algumas respostas têm `fim: "ficha"` em vez de `vai`: é a **última** pergunta.
- É como um **livro-jogo**: "se escolher A, vá para a página 12; se escolher B, vá para a 30".

```js
function opcoesDaFicha(nome) {
  return Array.from(ficha.querySelectorAll('input[name="' + nome + '"]')).map(function (campo) {
    return campo.value;
  });
}
```
- As opções de "desde quando", "força" e "evolução" **não** são escritas duas vezes: a Annie **lê da própria ficha**. Se um dia eu mudar uma opção na ficha, a Annie muda junto.
- `querySelectorAll(...)`: pega todos os campos com aquele nome. `Array.from`: vira uma lista. `.map(...)`: de cada campo, fica só o `value` (o texto da opção).

#### 2. A conversa é uma lista de respostas
```js
var respostas = [];

function passoAtual() {
  var ultima = respostas[respostas.length - 1];
  return ultima ? ultima.vai : "inicio";
}
```
- `respostas` guarda **o que a pessoa já respondeu**, em ordem.
- `respostas.length - 1`: a **posição da última** (a lista começa no 0).
- "Se existe uma última resposta (`?`), a pergunta da vez é para onde ela manda (`ultima.vai`); se não (`:`), estamos no começo (`"inicio"`)".

```js
respostas.pop();
desenhar(false);
```
- Isto é o **Voltar**: `pop()` **tira a última resposta** da lista, e o `desenhar` monta o chat de novo. Como o chat é sempre desenhado **a partir da lista**, voltar fica fácil: é como **apagar a última linha** de uma conversa no papel e reler.

#### 3. Responder
```js
function responder(passo, valor, texto, destino) {
  respostas.push({ passo: passo, valor: valor, texto: texto, vai: destino.vai, fim: destino.fim });
  if (destino.fim === "ficha") {
    aplicarNaFicha();
    lugarFinal = lugarPelaFicha();
  }
  desenhar(true);
  if (destino.fim === "ficha" && lugarFinal.nivel === "emergencia") {
    location.hash = "#emergencia";
  }
}
```
- `push(...)`: **coloca a resposta no fim** da lista.
- Se era a **última** pergunta (`fim === "ficha"`): marca a ficha (`aplicarNaFicha`) e pergunta à **regra da ficha** qual é o lugar (`lugarPelaFicha`, que está no `resumo.js`). É a mesma regra do resumo, e com o **mesmo sorteio** da unidade, por isso a Annie e o QR Code dizem a mesma UBS.
- `desenhar(true)`: redesenha o chat (o `true` = "com animação").
- Se o lugar é **emergência**, troca o endereço para `#emergencia`, que abre a tela "Ligue 192 agora".

#### 4. Marcar a ficha
```js
function marcarGrupo(nome, valores) {
  ficha.querySelectorAll('input[name="' + nome + '"]').forEach(function (campo) {
    campo.checked = valores.indexOf(campo.value) !== -1;
  });
}
```
- Passa por **cada opção** de um grupo da ficha (ex.: todas as queixas).
- `valores.indexOf(campo.value)`: procura a opção na lista de respostas. Se **não acha**, dá `-1`.
- `!== -1` = "achou". Então: **marca** o que foi respondido e **desmarca** o resto. É por isso que conversar de novo **troca** as queixas, em vez de somar.

```js
if (r.quem === "outra") {
  ficha.querySelector('[name="nome"]').value = r.nome_outro || "";
  ficha.dataset.paraOutra = "1";
} else {
  ficha.querySelector('[name="nome"]').value = nomeAgora;
  delete ficha.dataset.paraOutra;
}
```
- Para **outra pessoa**: o nome da ficha é o nome dela (ou vazio, `|| ""`), e a ficha ganha um **bilhetinho** `data-para-outra`. O resumo lê esse bilhete e **não** usa o nome de quem abriu o app.
- Para **mim**: usa o nome que a pessoa deu na entrada (`nomeAgora`, do `nome.js`) e **tira** o bilhete (`delete`).

#### 5. A Annie "digitando"
```js
if (animar && TEMPO_DIGITANDO > 0) {
  ... mostra os três pontinhos ...
  setTimeout(mostrarFala, TEMPO_DIGITANDO);
} else {
  mostrarFala();
}
```
- `setTimeout(receita, 900)`: "espere 900 milésimos (quase 1 segundo) e depois faça a receita". Os três pontinhos ficam na tela esse tempinho, e aí aparece a pergunta.
- Quem pediu para o celular **não fazer animações** (configuração de acessibilidade) recebe `TEMPO_DIGITANDO = 0`: a pergunta aparece na hora.

```js
vez = vez + 1;
var minhaVez = vez;
...
function mostrarFala() {
  if (minhaVez !== vez) return;
```
- **Cuidado que tive:** se a pessoa tocar em "Voltar" **enquanto** a Annie "digita", a pergunta antiga não pode aparecer depois. Cada desenho ganha um **número de senha** (`vez`). Quando o tempinho acaba, a fala confere: "a senha ainda é a minha?". Se não for, ela **desiste** (`return`).

#### 6. Erro que apareceu no caminho
- No fim da conversa, eu avisava a ficha "você mudou" com `ficha.dispatchEvent(new Event("change"))`. Deu **erro**: o código da ficha (`aoMudar`) espera que o aviso venha de **um campo** (para achar o grupo dele), e não da ficha inteira.
- **Correção:** chamar direto a função que reconta as partes, `contarPartes()`.
- Aprendi: antes de "fingir" um evento, ver **o que quem escuta espera receber**.

#### 7. 🎤 só no sim/não (`ligacoes.js`)
```js
var sim = document.querySelector('#conversa .respostas [data-resposta="sim"]');
var nao = document.querySelector('#conversa .respostas [data-resposta="nao"]');
if (!sim || !nao) {
  mostrarRecado("Nesta pergunta, toque na resposta.");
  return;
}
```
- Os botões de sim/não ganharam uma etiqueta (`data-resposta="sim"` / `"nao"`). O 🎤 procura essas etiquetas. **Sem elas** (ex.: a pergunta das queixas), ele avisa para tocar, em vez de apertar o botão errado.

### Testes (no navegador, comandado por um script, na largura de celular)
- **Alertas da ficha:** os 5 mostram o aviso vermelho e levam o resumo para emergência.
- **Conversa (29 conferências):** chama pelo nome; a barra anda; minha resposta vira balão; Voltar desfaz; idade "abc" e "200" não passam; UBS, UPA, casa e emergência; a ficha fica marcada; **o lugar da Annie = o lugar do resumo**; o histórico **atualiza** sem duplicar; conversar de novo **troca** as queixas; outra pessoa com e sem nome; saúde mental (188 e CAPS) sem mexer na ficha; abrir de novo recomeça. Sem nenhum erro de JavaScript.
- **Voz e microfone** (de mentira): "Ouvir" e "Ler tudo" leem a pergunta nova; 🎤 responde sim e não na pergunta de alerta e avisa nas outras.
- Rodei de novo os testes antigos (histórico, atualizar a página, a gaveta): tudo certo.
- Antes de cada parte, o teste **falhou** primeiro (provando que ele pega o problema).

### O que aprendi
- Uma regra só para decidir evita respostas diferentes para a mesma pessoa.
- Guardar a conversa como **lista de respostas** e redesenhar a partir dela deixa o "Voltar" simples.
- Pegar as opções **da própria ficha** evita escrever a mesma coisa em dois lugares.

---

## 17/12/2026 — Publicar nos dois: Vercel e HostGator (decidido por mim)

### Por quê
- A inscrição no hackathon exigia comprar um **plano da HostGator**. Então a HostGator deve ser parceira, e o "link na sua hospedagem" provavelmente é o plano de lá.
- **Decidi publicar nos dois:** a HostGator para a entrega e a Vercel (souin.vercel.app) para testar e mostrar.

### O que preparei
- Um pacote **`souin-para-hostgator.zip`** na pasta **Hackathon Saúde** da Área de Trabalho, com só o que o site precisa: `index.html`, `app.html`, `pdf.html` e as pastas `css`, `img` e `js` (22 arquivos, 185 KB). Sem diário, documentos ou configurações.
- O app funciona igual nos dois porque é só HTML, CSS e JavaScript, sem servidor, e todos os caminhos são **relativos** (`css/app.css`, e não `/css/app.css`).

### Erro que quase passou
- O compactador do Windows grava os caminhos com **barra invertida** (`css\app.css`). Servidores Linux, como o da HostGator, podem extrair isso como **um arquivo chamado "css\app.css"**, e não como uma pasta, e o site ficaria sem visual. Refiz o .zip com **barra normal** (`css/app.css`).

### Cuidados na HostGator
- O site tem que abrir com **https** (cadeado). Sem isso, o 🎤, a voz e o "Compartilhar PDF" podem não funcionar.
- O QR Code usa o **endereço de onde o app está aberto**. Aberto pela HostGator, o QR leva ao PDF na HostGator.
- **Toda mudança nova** precisa ir para os dois lugares: a Vercel eu publico daqui; para a HostGator, gerar o .zip de novo e subir.

---

## 17/12/2026 — Ideia: separar a página de apresentação e o app (ideia minha, para fazer depois)

### A ideia
- Hoje o `index.html` (a página que fala do Souin) e o `app.html` (o app) estão misturados: no celular, o index **pula sozinho** para o app.
- **Quero dois links:** um para **conhecer** o Souin (quem achou na internet e quem avalia a entrega) e outro para **usar** o app. O app abre sozinho e, no futuro, dá para **instalar** no celular, como um aplicativo.

### O que decidi
- **Um site só, com duas portas:**
  - `souin.vercel.app` → a página de apresentação
  - `souin.vercel.app/app.html` → o app
- Escolhi esse jeito (e não dois sites separados) porque funciona igual na HostGator com um envio só, e dá metade do trabalho para manter até o dia 21. Dá para separar em dois sites depois, se quiser.
- O desenho completo está em `docs/site-e-app-separados-design.md`.

### Achei no caminho
- O carrossel da página de apresentação mostra a tela "Resultado", que **não existe mais** (saiu quando a conversa virou de verdade). Precisa trocar por uma tela que existe (a ideia é o **Mapa**).

---

## 17/12/2026 — A página de apresentação aparece no celular, com QR Code de verdade

### Onde mudou
- `index.html`: tirei o pulo automático do celular para o app; o botão "APP" virou "Abrir o app"; o carrossel mostra o **Mapa** no lugar do "Resultado" (essa tela não existe mais); o QR Code de enfeite virou uma caixa vazia que o JavaScript preenche.
- `js/site.js`: desenha o QR Code de verdade e segura a página no topo enquanto as telinhas do carrossel carregam.
- `css/site.css`: regras para o celular (até 600 px de largura) e o `overflow: clip` no destaque.

### O que mudou
- Agora `souin.vercel.app` mostra **sempre** a página de apresentação, no computador e no celular. Para usar, a pessoa toca em "Abrir o app" (ou vai direto em `souin.vercel.app/app.html`).
- No computador aparece um **QR Code de verdade**: apontando a câmera do celular, abre o app.
- No celular o QR some (quem já está no celular só toca no botão), e o botão do 192 do topo vira só o ícone do telefone, para tudo caber.

### Como funciona (JavaScript): o QR Code de verdade

```js
var caixaQR = document.querySelector(".qr__codigo--real");
if (caixaQR && window.qrcode) {
  var linkDoApp = new URL("app.html", location.href).href;
  var qr = qrcode(0, "M");
  qr.addData(linkDoApp);
  qr.make();
  caixaQR.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  caixaQR.dataset.link = linkDoApp;
}
```

Linha por linha:
1. `var caixaQR = document.querySelector(".qr__codigo--real");`: `var` cria uma "gaveta" com o nome `caixaQR`. `document` é a página inteira. `querySelector` procura **o primeiro** elemento com a classe `qr__codigo--real` (o quadradinho onde o QR vai ficar). É como procurar na estante o primeiro livro com uma etiqueta.
2. `if (caixaQR && window.qrcode) {`: `if` quer dizer "se". `&&` quer dizer "e também". Só continua **se** a caixa existe **e** se a biblioteca do QR (`qrcode.js`) carregou. Se faltar um dos dois, pula tudo e nada quebra.
3. `var linkDoApp = new URL("app.html", location.href).href;`: `location.href` é o endereço da página aberta agora. `new URL("app.html", ...)` monta o endereço do app **a partir** dele, como dizer "a sala ao lado desta". Na Vercel vira `https://souin.vercel.app/app.html`; na HostGator, o endereço de lá. Por isso o QR nunca aponta para o site errado. `.href` pega o endereço pronto, como texto.
4. `var qr = qrcode(0, "M");`: cria um QR em branco. O `0` deixa a biblioteca escolher o tamanho certo para o texto. O `"M"` é o nível de correção: o QR ainda funciona mesmo com uns 15% manchados.
5. `qr.addData(linkDoApp);`: coloca o endereço dentro do QR.
6. `qr.make();`: monta os quadradinhos pretos e brancos.
7. `caixaQR.innerHTML = qr.createSvgTag({ ... });`: `createSvgTag` transforma o QR em um desenho SVG (desenho que não perde qualidade quando aumenta). `innerHTML =` coloca esse desenho **dentro** da caixa. `cellSize: 4` é o tamanho de cada quadradinho, `margin: 0` tira a borda branca (a caixa já tem a dela) e `scalable: true` deixa o desenho esticar para caber.
8. `caixaQR.dataset.link = linkDoApp;`: guarda o endereço num "bilhetinho" (`data-link`) preso na caixa. Serve para o teste conferir para onde o QR leva.

**O caminho:** a página carrega → o `site.js` acha a caixa → monta o endereço do app → desenha o QR → coloca na caixa.

### Como funciona (JavaScript): a página não "desce sozinha"

**O problema:** as telinhas do carrossel são o app de verdade, abertas com `#` no endereço (`app.html#mapa`). Quando o navegador abre um endereço com `#`, ele rola até aquela parte e, sem querer, rolava **a página de fora** junto. No celular, a página abria já descida e torta para o lado.

```js
var mexeu = false;
["wheel", "touchstart", "keydown", "mousedown"].forEach(function (evento) {
  addEventListener(evento, function () {
    mexeu = true;
  }, { passive: true });
});
addEventListener("scroll", function () {
  if (!mexeu && !location.hash && scrollY > 0) scrollTo({ top: 0, behavior: "instant" });
});
```

Linha por linha:
1. `var mexeu = false;`: uma gaveta que começa com "não" (`false`). Ela vai lembrar se **a pessoa** já mexeu na página.
2. `["wheel", "touchstart", "keydown", "mousedown"]`: uma lista com os jeitos de mexer: rodinha do mouse, encostar o dedo na tela, apertar uma tecla, clicar.
3. `.forEach(function (evento) { ... })`: "para cada um da lista, faça isto". O `evento` é o nome da vez (primeiro `"wheel"`, depois `"touchstart"`...).
4. `addEventListener(evento, function () { mexeu = true; }, ...)`: põe um "vigia" na página. Quando aquilo acontece, a gaveta `mexeu` vira "sim" (`true`).
5. `{ passive: true }`: avisa o navegador que o vigia só **olha**, não impede a rolagem. Assim a rolagem continua lisa no celular.
6. `addEventListener("scroll", function () { ... })`: outro vigia, agora para **qualquer** rolagem da página.
7. `if (!mexeu && !location.hash && scrollY > 0)`: o `!` quer dizer "não". Se a pessoa **não** mexeu, **e** o endereço **não** tem `#` (ninguém pediu para ir a uma parte da página), **e** a página saiu do topo (`scrollY > 0`)...
8. `scrollTo({ top: 0, behavior: "instant" })`: ...volta para o topo **na hora**, sem animação.

**Comparação:** é como uma criança empurrando o carrinho de compras enquanto você ainda não pegou nele. O vigia segura o carrinho no lugar. Quando **você** pega no carrinho (rola, toca, clica), ele larga e deixa você levar para onde quiser.

### Erros no caminho
- Primeiro tentei voltar para o topo quando cada telinha **terminava de carregar**. Não funcionou: o teste mostrou que a descida começa **depois** do carregar, e devagar (rolagem suave). Troquei por "desfazer qualquer rolagem até a pessoa mexer".
- O texto do destaque também ficava cortado para o lado. O destaque tinha `overflow: hidden` (esconde o que sobra, mas ainda deixa rolar por dentro). Troquei por `overflow: clip`, que esconde e **não** deixa rolar.
- Antes, o teste de "passa da largura?" dava certo sem querer: o celular pulava para o app e nem chegava a ver a página.

### O que aprendi
- Um `#` no endereço de um `iframe` (a janelinha com outra página dentro) pode rolar a página de fora.
- `overflow: hidden` × `overflow: clip`: os dois escondem, mas só o `clip` impede de rolar por dentro.
- O QR sempre deve ser montado a partir do endereço atual (`location.href`), e não com o endereço escrito à mão.

## 17/12/2026 — Mapa: o caminho e o pontinho piscando vão até o lugar certo (pedido meu)

### Onde mudou
- `app.html` (desenho do mapa) e `css/app.css`. Não teve JavaScript.

### O que mudou
- Antes, a linha pontilhada que "anda" ia **sempre** até a UBS azul, mesmo com o filtro UPA ou Hospital.
- Agora são **três caminhos** e **três anéis piscando**, um para cada tipo: UBS (azul), UPA 24h (laranja) e Hospital (vermelho). Só aparece o do filtro escolhido. Em "Todas", vai até a UBS mais perto.
- Como o botão "Ver no mapa" do resumo já marca o filtro certo (UBS, UPA ou Hospital), o mapa agora acende o caminho da cor do resultado.

### Como funciona (CSS)
- Cada caminho tem a sua classe: `mapa__caminho--ubs`, `mapa__caminho--upa`, `mapa__caminho--hospital` (e os anéis: `mapa__alvo--...`).
- O CSS esconde o da UPA e o do Hospital. Quando o filtro UPA está marcado (`:has(#filtro-upa:checked)`), ele esconde o da UBS e mostra o da UPA. O mesmo vale para o Hospital.
- O anel usa a mesma animação `radar` do pontinho "você": cresce e some, de novo e de novo.
- Quem pede "menos movimento" no celular vê o anel parado (regra que já existia no `base.css`).

### Testes
- Com cada filtro (Todas, UBS, UPA 24h, Hospital): só um caminho e só um anel aparecem, do tipo certo, e o anel está animado. Tudo passou.

## 17/12/2026 — Anel pulsando no botão do SAMU (192) (escolhido por mim)

### Onde mudou
- `css/app.css`. Não teve JavaScript.

### O que mudou
- O botão vermelho "Ligar para o SAMU (192)" ganhou um **anel vermelho** que sai dele, cresce e some, sem parar. Ele aparece na tela de emergência e no fim da conversa, quando a Annie manda ligar.
- **Não** pulsa: o botão vermelho do CVV (188), que usa o mesmo estilo, e o 192 pequeno do topo. Se ele piscasse o tempo todo, assustaria quem está só olhando o app.

### Como funciona (CSS)
- A regra `.botao--perigo[href="tel:192"]` quer dizer "o botão vermelho **cujo link liga para o 192**". Assim o do 188 fica de fora sem precisar de classe nova.
- A animação `anel-192` muda a sombra do botão (`box-shadow`): começa grudada no botão, vermelha, e vai até 14 px de distância, ficando transparente. Parece uma onda saindo do botão.
- Quem pede "menos movimento" no celular vê o botão parado.

### Erros no caminho
- Na primeira foto o anel não aparecia. Medi a sombra várias vezes e ela estava lá, crescendo. O problema era só o meu jeito de "congelar" a animação para a foto. Pausei a animação no meio (meio segundo) e aí a foto mostrou o anel.
- Ao rodar os testes antigos, passei o endereço da página de apresentação no lugar do app, e eles falharam. Com o endereço certo (`app.html`), passaram todos: alertas, conversa e voz.

## 17/12/2026 — Início: a Annie mais organizada (pedido meu)

### Onde mudou
- `app.html` (o cartão da Annie no início) e `css/app.css`.

### O que mudou
- **Antes:** a Annie perguntava "Como você está se sentindo hoje?" e logo embaixo vinha "Me conte o que você sente...". Era a mesma coisa duas vezes, num balão solto no meio, e havia dois botões (o grande e um redondo de 🎤) que faziam a mesma coisa.
- **Agora:** a Annie fica à esquerda e o balão dela ao lado, com a pontinha apontando para ela, igual aos balões da conversa: "Oi! Eu sou a Annie. O que você está sentindo hoje?". Embaixo, em letra menor: "Eu te ajudo a achar o lugar certo para ser atendido." E **um botão só**: "Conversar com a Annie" (o microfone continua dentro da conversa).

### Erro no caminho
- Na primeira foto o balão ficou claro e estreito. O estilo geral dos balões (`.balao`) vinha **depois** no arquivo e passava por cima do meu. No CSS, quando duas regras têm a mesma força, vence a que está mais embaixo. Deixei a minha mais forte escrevendo `.annie-chama .annie-chama__balao` (duas classes vencem uma).

### Testes
- Uma pergunta só, a Annie à esquerda do balão, um botão só que abre a conversa, e nada passa da largura, nem num celular bem estreito (320 px).

### O que aprendi
- No CSS, a regra mais **específica** vence. Se a força for igual, vence a que vem **depois**.

## 17/12/2026 — Annie viva no início (escolhido por mim)

### Onde mudou
- `css/app.css`. Não teve JavaScript.

### O que mudou
- Quando o início abre, a Annie dá um **"oi"**: inclina a cabeça para um lado e para o outro.
- Depois ela fica **respirando** de leve: sobe um pouquinho e cresce um tiquinho, devagar, sem parar.
- O **balão** dela aparece logo depois, crescendo a partir da pontinha (perto da Annie), com um pulinho no fim. Por último entram a frase e o botão, um depois do outro.
- Quem pede "menos movimento" no celular vê tudo parado e já pronto.

### Como funciona (CSS)
- `animation: annie-oi 1s 0.3s ..., annie-respira 4s 1.3s ... infinite;`: duas animações na mesma Annie. A primeira (o "oi") dura 1 segundo e começa aos 0,3 s. A segunda (respirar) começa aos 1,3 s, quando o "oi" acaba, e repete para sempre (`infinite`).
- `transform-origin: 50% 100%`: o ponto em que a Annie "gira" fica embaixo, no meio, como o pescoço. Por isso parece que ela inclina a cabeça, e não que roda inteira no ar.
- O balão usa `transform-origin: 0 100%` (canto de baixo, à esquerda, onde fica a pontinha). Por isso ele parece **sair** da Annie.
- Os atrasos (0,6 s o balão, 0,9 s a frase, 1,1 s o botão) fazem tudo entrar em fila, como numa conversa.
- Toda vez que a pessoa volta para o início, a tela é mostrada de novo e as animações recomeçam sozinhas.

### Testes
- A Annie tem as duas animações ("oi" e respirar sem parar); o balão sai dela; a frase e o botão entram depois; no fim, tudo fica visível. Com "menos movimento", tudo fica parado e visível. Passou.

## 17/12/2026 — Annie falando (escolhido por mim)

### Onde mudou
- `js/ligacoes.js` (a parte do 🔊) e `css/app.css`.

### O que mudou
- Enquanto a voz lê (pelo "🔊 Ler tudo" ou pelo "Ouvir" de um balão), a **Annie do topo da conversa balança de leve**, como quem fala, e solta **ondas verdes** em volta.
- O **balão que está sendo lido** ganha um contorno verde.
- Quando a voz termina, quando a pessoa toca para parar ou quando sai da conversa, tudo volta ao normal.

### Como funciona (JavaScript)

```js
var telaConversa = document.getElementById("conversa");
var vezDaFala = 0; // cada fala nova ganha um número; só a última vale

function mostrarFalando(balao) {
  telaConversa.classList.add("annie-falando");
  if (balao) balao.classList.add("balao--lendo");
}

function esconderFalando() {
  telaConversa.classList.remove("annie-falando");
  document.querySelectorAll(".balao--lendo").forEach(function (balao) {
    balao.classList.remove("balao--lendo");
  });
}

function pararDeFalar() {
  vezDaFala++; // o "terminou" da fala antiga não vale mais
  if (temVoz) speechSynthesis.cancel();
  botaoLerTudo.setAttribute("aria-pressed", "false");
  esconderFalando();
}

function falar(texto, aoTerminar, balao) {
  if (!temVoz) {
    mostrarRecado("Este navegador não lê em voz alta.");
    return;
  }
  pararDeFalar(); // para o que estava falando antes
  var minhaVez = vezDaFala;
  var fala = new SpeechSynthesisUtterance(texto);
  fala.lang = "pt-BR";
  fala.rate = 0.95;
  fala.onend = fala.onerror = function () {
    if (minhaVez !== vezDaFala) return; // já começou outra fala
    esconderFalando();
    if (aoTerminar) aoTerminar();
  };
  mostrarFalando(balao);
  speechSynthesis.speak(fala);
}
```

Linha por linha:
1. `var telaConversa = document.getElementById("conversa");`: acha a tela da conversa pelo `id` e guarda na gaveta `telaConversa`.
2. `var vezDaFala = 0;`: um **contador de senhas**, como o da padaria. Cada fala nova pega a próxima senha.
3. `function mostrarFalando(balao) {`: cria uma "receita" chamada `mostrarFalando`. O `balao` é o balão que vai ser lido (pode não ter nenhum).
4. `telaConversa.classList.add("annie-falando");`: `classList` é a lista de classes (etiquetas) de um elemento. `add` cola a etiqueta `annie-falando` na tela. O CSS vê a etiqueta e faz a Annie balançar.
5. `if (balao) balao.classList.add("balao--lendo");`: **se** tem um balão, cola nele a etiqueta `balao--lendo` (o contorno verde).
6. `function esconderFalando() {`: a receita do contrário.
7. `telaConversa.classList.remove("annie-falando");`: `remove` descola a etiqueta. A Annie para.
8. `document.querySelectorAll(".balao--lendo").forEach(...)`: acha **todos** os balões marcados e, para cada um (`forEach`), descola a etiqueta.
9. `function pararDeFalar() {`: a receita de parar tudo.
10. `vezDaFala++;`: o `++` soma 1 no contador. É como chamar a próxima senha: quem tinha a senha antiga não é mais atendido.
11. `if (temVoz) speechSynthesis.cancel();`: se o navegador sabe falar, manda a voz se calar (`cancel`).
12. `botaoLerTudo.setAttribute("aria-pressed", "false");`: o botão "Ler tudo" volta a parecer "solto".
13. `esconderFalando();`: usa a receita do passo 6.
14. `function falar(texto, aoTerminar, balao) {`: a receita de falar. Recebe o texto, o que fazer quando acabar e o balão.
15. `if (!temVoz) { ... return; }`: se o navegador **não** sabe falar, mostra um aviso e para por aqui (`return` = "volta, não faz o resto").
16. `pararDeFalar();`: antes de falar algo novo, cala o que estava falando.
17. `var minhaVez = vezDaFala;`: esta fala guarda a **sua** senha.
18. `var fala = new SpeechSynthesisUtterance(texto);`: cria a "fala" com o texto (`new` = "fabrique uma nova").
19. `fala.lang = "pt-BR"; fala.rate = 0.95;`: em português do Brasil, um pouquinho mais devagar.
20. `fala.onend = fala.onerror = function () { ... }`: o que fazer quando a fala **acabar** (`onend`) **ou der erro** (`onerror`). Os dois recebem a mesma receita.
21. `if (minhaVez !== vezDaFala) return;`: `!==` quer dizer "é diferente de". Se a senha desta fala não é mais a atual, outra fala já começou: não mexe em nada.
22. `esconderFalando(); if (aoTerminar) aoTerminar();`: se ainda é a vez dela, a Annie para e faz o "quando acabar", se tiver.
23. `mostrarFalando(balao);`: a Annie começa a "falar" na tela.
24. `speechSynthesis.speak(fala);`: o navegador começa a ler em voz alta.

**O caminho:** a pessoa toca em "Ouvir" → `falar(texto, null, balão)` → `pararDeFalar` cala a fala antiga e passa a senha → esta fala pega a senha nova → a Annie balança e o balão fica marcado → o navegador lê → acabou → confere a senha → a Annie para.

**Por que a senha:** quando a pessoa toca em "Ouvir" no meio de outra fala, o navegador avisa "terminou" da fala **antiga** um pouquinho **depois** de a nova começar. Sem a senha, esse aviso atrasado faria a Annie parar enquanto a fala nova ainda estava tocando. É como na padaria: se chamaram a senha 8, quem tem a 7 e chega atrasado não é mais atendido.

### Duas mudancinhas no resto
- O "Ouvir" agora passa o balão para o `falar` (terceira informação), para ele ser marcado.
- O "Ler tudo" só fica "apertado" **depois** de começar a falar, e só se o navegador souber falar.

### Testes
- Com uma voz "de mentira" que o teste controla: a Annie começa parada; com "Ler tudo" ela fala (balança e solta ondas); quando a voz acaba, ela para; tocando de novo em "Ler tudo", para; o "Ouvir" marca o balão; trocar de fala no meio não faz a Annie parar antes da hora; saindo da conversa, ela para. Tudo passou, e o teste antigo da voz e do microfone também.

### O que aprendi
- Os avisos do navegador ("terminou") podem chegar **atrasados**. Um contador de "vez" (senha) resolve: só a última fala manda.

## 17/12/2026 — A Annie ganhou voz de menina (pedido meu)

### Onde mudou
- `js/ligacoes.js` (a parte "a Annie lê em voz alta")

### O que mudou
- **Problema que eu achei:** no Chrome do computador, a Annie falava com **voz de homem**, com cara de robô e devagar.
- **Por quê:** o app nunca escolhia uma voz. Só dizia "fale em português" e o navegador usava a voz padrão dele. No Chrome do Windows, a padrão em português é a **Microsoft Daniel**, que é masculina.
- **Agora:** o app procura sozinho uma **voz feminina**, da mais natural para a mais simples:
  1. **Francisca** ou **Thalita** (vozes "naturais" do Edge)
  2. **Google português do Brasil** (Chrome, precisa de internet)
  3. **Luciana** (iPhone)
  4. **Maria** (a do Windows, que funciona sem internet)
  5. Se não achar nenhuma dessas: qualquer voz em português **que não tenha nome de homem**
- A fala ficou **um pouco mais rápida** (de 0,95 para 1,1) e com o **tom um pouco mais agudo** (1,1).

### Como funciona (JavaScript), linha por linha

```js
var vozesPreferidas = ["Francisca", "Thalita", "Google português do Brasil", "Luciana", "Maria"];
```
- `var` cria uma "caixinha" com nome (`vozesPreferidas`).
- Os colchetes `[ ]` fazem uma **lista** (em programação: *array*). A ordem importa: a primeira é a que eu mais quero.
- Pense numa **lista de compras com preferência**: "quero a marca A; se não tiver, a B; se não tiver, a C...".

```js
var vozesMasculinas = /Daniel|Ant[oô]nio|Felipe|Donato|F[aá]bio|J[uú]lio|Humberto|Nicolau|Val[eé]rio/i;
```
- O que está entre as barras `/ ... /` é um **padrão de busca** (*expressão regular*). Ele serve para perguntar "esse texto tem algum desses nomes?".
- A barra em pé `|` quer dizer **"ou"**: Daniel **ou** Antônio **ou** Felipe...
- `[oô]` quer dizer "aqui pode ser `o` **ou** `ô`". Assim pega "Antonio" e "Antônio".
- O `i` do fim quer dizer "**tanto faz maiúscula ou minúscula**".
- É a lista de **"não quero"**: nomes das vozes masculinas que existem em português.

```js
var vozDaAnnie = null;
```
- Uma caixinha que vai guardar a voz escolhida. `null` quer dizer "**vazia, por enquanto**".

```js
function escolherVoz() {
```
- `function` cria uma **receita** com nome (`escolherVoz`). Ela não roda sozinha: só quando alguém chamar `escolherVoz()`.

```js
  var vozes = speechSynthesis.getVoices().filter(function (voz) {
    return /^pt[-_]BR/i.test(voz.lang);
  });
```
- `speechSynthesis` é a parte do navegador que **fala**.
- `.getVoices()` pede: "me dá a lista de **todas** as vozes que você tem" (inglês, espanhol, português...).
- `.filter(...)` é uma **peneira**: passa por cada voz e só deixa ficar as que respondem "sim" à pergunta de dentro.
- A pergunta é `/^pt[-_]BR/i.test(voz.lang)`: "o idioma (`lang`) dessa voz **começa** (`^`) com `pt-BR` ou `pt_BR`?". O `.test(...)` responde `true` (sim) ou `false` (não).
- No fim, `vozes` tem **só as vozes em português do Brasil**.

```js
  for (var i = 0; i < vozesPreferidas.length; i++) {
```
- `for` é uma **repetição**: "faça isso para cada item da lista de preferidas".
- `i` é o **número da vez**: começa em `0` (a primeira da lista, porque em JavaScript a contagem começa do zero).
- `i < vozesPreferidas.length` quer dizer "continue enquanto não passar do fim da lista" (`length` = quantos itens tem).
- `i++` quer dizer "some 1 no `i`" ao fim de cada volta.

```js
    var achada = vozes.find(function (voz) {
      return voz.name.indexOf(vozesPreferidas[i]) !== -1;
    });
```
- `vozesPreferidas[i]` pega o nome da vez (na 1ª volta, "Francisca").
- `.find(...)` procura **a primeira** voz que responde "sim". Se nenhuma responde, devolve `undefined` (nada).
- `voz.name.indexOf("Francisca")` procura a palavra dentro do nome da voz. Se **não achar**, dá `-1`. Então `!== -1` quer dizer "**achou**".
- Exemplo: o nome "Microsoft Francisca Online (Natural)" tem "Francisca" dentro, então é ela.

```js
    if (achada) return (vozDaAnnie = achada);
  }
```
- `if (achada)`: "se achou alguma...".
- `vozDaAnnie = achada` guarda a voz na caixinha, e o `return` **encerra a receita na hora**. Não precisa olhar o resto da lista.
- Se não achou, o `for` vai para a próxima preferida.

```js
  vozDaAnnie = vozes.find(function (voz) { return !vozesMasculinas.test(voz.name); }) || null;
}
```
- Só chega aqui se **nenhuma** preferida existir no aparelho.
- Procura a primeira voz em português cujo nome **não** (`!`) bate com a lista de nomes masculinos.
- `|| null` quer dizer "se não achar nada, deixa vazio". Vazio = o navegador usa a voz dele.

```js
if (temVoz) {
  escolherVoz();
  speechSynthesis.addEventListener("voiceschanged", escolherVoz);
}
```
- `if (temVoz)`: só faz isso se o navegador sabe falar.
- `escolherVoz();` roda a receita **agora**.
- **Pegadinha que aprendi:** no Chrome, a lista de vozes **chega atrasada**. Na primeira vez, `getVoices()` pode vir **vazia**. Por isso o `addEventListener("voiceschanged", escolherVoz)` diz: "**quando a lista de vozes mudar (chegar), escolha de novo**". É como pedir o cardápio: se o garçom ainda não trouxe, você escolhe quando ele chegar.

E na hora de falar (dentro de `falar`):

```js
  if (vozDaAnnie) fala.voice = vozDaAnnie;
  fala.rate = 1.1;
  fala.pitch = 1.1;
```
- `fala` é a frase que vai ser falada.
- "Se tem uma voz escolhida, use ela" (`fala.voice`).
- `rate` é a **velocidade** (1 = normal). Antes era 0,95; agora 1,1.
- `pitch` é o **tom** (1 = normal). Um pouco acima fica mais agudo.

### O caminho que o código faz
1. A página abre → `escolherVoz()` roda (a lista pode estar vazia ainda).
2. O Chrome termina de carregar as vozes → dispara `voiceschanged` → `escolherVoz()` roda de novo, agora com a lista cheia.
3. A peneira deixa só as vozes pt-BR → procura Francisca, Thalita, Google, Luciana, Maria, nessa ordem → guarda a primeira que achar.
4. Quando eu toco no 🔊, `falar()` usa essa voz, mais rápida e mais aguda.

### Testes
- Testei a escolha com listas de vozes de mentira:
  - Daniel + Maria + Google → escolheu **Google português do Brasil**
  - Daniel + Maria → escolheu **Maria**
  - Francisca + Antonio (Edge) → escolheu **Francisca**
  - Só Daniel → nenhuma (fica a do navegador; não tem outra)
- No meu Windows estão instaladas: **Microsoft Maria** (pt-BR, feminina) e Zira (inglês). Então, mesmo sem internet, a Annie fala com a Maria.
- Falta eu **ouvir de verdade** no Chrome e no celular.

### O que aprendi
- Se o app não escolhe a voz, quem escolhe é o navegador, e cada um escolhe diferente.
- A lista de vozes do Chrome chega atrasada, então é preciso escolher de novo quando ela chegar.

## 17/12/2026 — Escolhi a voz da Annie (feito por mim)

### Onde mudou
- `js/ligacoes.js`

### O que mudou
- Abri uma **página de teste de vozes** no Chrome (com todas as vozes em português, uma barrinha de velocidade e outra de tom) e **escolhi sozinha**:
  - Voz: **Google português do Brasil**
  - Velocidade: **1,2**
  - Tom: **0,85** (um pouco mais grave que o normal)
- A Google português passou a ser a **primeira** da lista de preferidas.

```js
var vozesPreferidas = ["Google português do Brasil", "Francisca", "Thalita", "Luciana", "Maria"];
```
- Só mudou a **ordem** da lista: a que eu escolhi vem primeiro. O resto do caminho é o mesmo da entrada anterior.

```js
  fala.rate = 1.2;
  fala.pitch = 0.85;
```
- `rate` = velocidade (1 = normal). `pitch` = tom (1 = normal; abaixo de 1 fica mais grave).

### Um erro no caminho
- Achei que a voz ia ler os sinais ("ponto", "vírgula") e os números de um jeito esquisito, e cheguei a fazer uma "limpeza" do texto que trocava "192" por "1 9 2" e colocava pausas a mais.
- **Eu disse que ela não lê os sinais** e que eu só queria que ela lesse normal, sem pausas inventadas. Então a limpeza saiu. Se alguma palavra sair errada, eu aviso.

### O que aprendi
- Antes de "consertar" algo, testar e ouvir de verdade. O que parecia problema não era.
- Uma página de teste simples ajuda a decidir rápido coisas de gosto, como voz.

## 17/12/2026 — Pergunta com cara de pergunta (pedido meu)

### Onde mudou
- `js/ligacoes.js`, na receita `falar`

### O problema
- A Annie lia **"Oi, Ana! O que te traz aqui hoje?"** como se fosse uma **afirmação**, sem a "subidinha" de pergunta no fim.
- O texto chegava certo, **com o "?"**. Quem errava era a voz da Google no Chrome, que às vezes ignora a entonação quando recebe um texto comprido de uma vez.
- O navegador **não tem um jeito de marcar** "isto aqui é pergunta" para a voz. Então fizemos duas coisas para ajudar.

### O que mudou
1. A voz agora recebe **uma frase de cada vez**, em vez do texto todo de uma vez.
2. A frase que termina com **"?"** é lida com o **tom um pouco mais alto** (1,05 em vez de 0,85).

### Como funciona (JavaScript), linha por linha

```js
  var frases = texto.match(/[^.?!]+[.?!]*/g) || [texto];
```
- `texto.match(...)` procura pedaços do texto que seguem um padrão e devolve uma **lista** com todos eles.
- O padrão `/[^.?!]+[.?!]*/g`, por partes:
  - `[^.?!]+` = "um monte de letras que **não** são `.` `?` ou `!`" (o `^` dentro dos colchetes quer dizer **não**; o `+` quer dizer "um ou mais").
  - `[.?!]*` = "e depois os sinais de fim, se tiver" (o `*` quer dizer "zero ou mais").
  - `g` = "pegue **todos** os pedaços, não só o primeiro".
- Resultado: `"Oi, Ana! O que te traz aqui hoje?"` vira `["Oi, Ana!", " O que te traz aqui hoje?"]`.
- `|| [texto]` = "se não achar nada, usa o texto inteiro como uma lista de um item só".
- Comparação: é como **cortar um pão em fatias** nos pontos finais, de interrogação e de exclamação.

```js
  frases.forEach(function (frase, n) {
```
- `forEach` = "**para cada** frase da lista, faça o que está aqui dentro".
- `frase` é a fatia da vez. `n` é o **número** dela (0 para a primeira, 1 para a segunda...).

```js
    var fala = new SpeechSynthesisUtterance(frase.trim());
```
- `new SpeechSynthesisUtterance(...)` cria uma "**fala**": um pacotinho com o texto que a voz vai ler.
- `.trim()` tira os espaços do começo e do fim da frase.

```js
    fala.lang = "pt-BR";
    if (vozDaAnnie) fala.voice = vozDaAnnie;
    fala.rate = 1.2;
```
- Igual a antes: português, a voz que eu escolhi e a velocidade 1,2. Agora isso vai **em cada frase**.

```js
    fala.pitch = /\?$/.test(frase.trim()) ? 1.05 : 0.85;
```
- `/\?$/` é o padrão "**termina** (`$`) com ponto de interrogação". A barra `\` antes do `?` diz "é o sinal `?` mesmo", porque sozinho o `?` tem outro significado nos padrões.
- `.test(...)` responde **sim** ou **não**.
- `condição ? A : B` é um "**se/senão** numa linha só": se for pergunta, o tom é **1,05**; se não, **0,85**.

```js
    if (n === frases.length - 1) {
      fala.onend = fala.onerror = function () { ... };
    }
```
- `frases.length - 1` é o número da **última** frase (se são 2 frases, os números são 0 e 1; a última é 1).
- `===` pergunta "é igual?".
- Só a **última** frase ganha o aviso de "acabei" (`onend`). Senão, a Annie pararia de "falar" (a animação) já no fim da primeira frase.

```js
    speechSynthesis.speak(fala);
  });
```
- `speak` coloca a frase numa **fila**. A voz lê uma, termina, e começa a próxima sozinha.
- Comparação: é como uma **fila do mercado**. Cada frase espera a anterior passar no caixa.

### O caminho
1. Eu toco no 🔊 → `falar("Oi, Ana! O que te traz aqui hoje?")`.
2. O texto é cortado em `"Oi, Ana!"` e `"O que te traz aqui hoje?"`.
3. A primeira entra na fila com tom 0,85. A segunda é pergunta, então entra com tom 1,05.
4. A voz lê uma depois da outra. Quando a última acaba, a animação da Annie falando para.

### Testes
- Testei o corte das frases com três textos da conversa: cortou certo, e só a frase com "?" foi marcada como pergunta.
- Falta **eu ouvir** se a pergunta ficou com cara de pergunta.

### O que aprendi
- A voz do navegador lê o texto, mas não deixa a gente "mandar" na entonação. Dá para ajudar cortando em frases e mudando o tom.
- Um efeito colateral bom: no Chrome, textos muito compridos às vezes **param no meio**. Cortando em frases, isso não acontece.

## 17/12/2026 — Toque nos botões (escolhido por mim)

### Onde mudou
- `css/app.css` (bloco novo "toque nos botões", no fim)
- `js/ligacoes.js` (parte 4, uma linha para o iPhone)
- Foto: `docs/esbocos/32-toque-nos-botoes.png` (e `esboco-42` na pasta Esboços)

### O que mudou
- Ao **tocar** em qualquer botão do app (respostas, botões verdes, voltar, menu, a Annie do menu, a pílula do 192), ele **afunda um pouquinho**. Ao **soltar**, volta com uma **molinha**.
- As **pílulas** que a gente marca (ficha, filtro do mapa, queixas da conversa) dão um **pulinho** quando são marcadas.
- Quem desliga as animações no celular não vê nada disso (a regra que já existia no `base.css` desliga tudo).

### Como funciona (CSS)
- `scale: 0.94` deixa o botão com 94% do tamanho enquanto o dedo está em cima (`:active` = "está sendo apertado").
- Usei **`scale`** e não **`transform`** de propósito. As respostas da conversa já entram com uma animação que usa `transform` e ela "travaria" o `transform` do toque. O `scale` é uma propriedade separada, então os dois não brigam.
- A volta com molinha vem do `cubic-bezier(0.34, 1.8, 0.64, 1)`. O `1.8` faz o botão passar um pouquinho do tamanho normal e voltar, como uma mola.
- Ao apertar, o tempo é **0,08 s** (afunda rápido). Ao soltar, **0,35 s** (volta devagarinho, com mola).
- O pulinho (`@keyframes marcar`) vai de 90% → 108% → 100% do tamanho.

### Como funciona (JavaScript), a linha do iPhone

```js
document.addEventListener("touchstart", function () {}, { passive: true });
```
- `document` é a **página inteira**.
- `addEventListener("touchstart", ...)` quer dizer "**quando** alguém **encostar o dedo** na tela, faça isto".
- `function () {}` é uma receita **vazia**: não faz nada!
- `{ passive: true }` avisa o navegador: "**não vou atrapalhar a rolagem**". Assim a página continua rolando lisinha.
- **Por que uma receita que não faz nada?** O Safari do iPhone só ativa o `:active` (o "está sendo apertado") se a página estiver **escutando toques**. É como uma campainha que só funciona se tiver alguém em casa: a gente coloca "alguém em casa" só para ela tocar.

### Testes
- Testei num navegador automático (Chromium):
  - resposta da conversa **apertada**: tamanho 0,94. **Solta**: volta ao normal.
  - pílula "A+" da ficha: logo depois de marcar estava em 1,06 (no meio do pulinho) e depois voltou ao normal.
  - nenhum erro na página.
- Falta testar **no meu celular**.

### O que aprendi
- `transform` e `scale` parecem a mesma coisa, mas são propriedades diferentes. Uma animação que trava o `transform` não trava o `scale`.

## 17/12/2026 — Resultado aparecendo (escolhido por mim)

### Onde mudou
- `css/app.css` (bloco novo "resultado aparecendo", no fim)
- `js/conversa.js` (uma linha na receita `balaoDoFim`)
- Fotos: `docs/esbocos/33-resultado-chegando.png` e `34-emergencia-em-cascata.png` (e `esboco-43` e `esboco-44` na pasta Esboços)

### O que mudou
- **Fim da conversa:** o último balão da Annie (o do resultado) agora:
  - tem uma **faixa na cor do lugar** indicado: verde (casa), azul (UBS), laranja-escuro (UPA) ou vermelho (emergência);
  - chega **crescendo, com uma molinha**;
  - solta um **brilho** em volta, na mesma cor, que se espalha e some.
  - Os **botões do fim** entram **um depois do outro**. O do SAMU entra e continua com o anel pulsando.
- **Tela de emergência:** as partes aparecem **em cascata**, de cima para baixo. Primeiro a Annie (com uma molinha), depois a etiqueta, o título "Ligue 192 agora", a frase, a lista e, por último, os botões.

### Como funciona (JavaScript), a linha nova

```js
  balao.classList.add("conversa__fim--" + lugar.nivel); // a cor do lugar (CSS)
```
- `balao` é o balão do resultado que a Annie vai mostrar.
- `.classList` é a **lista de classes** (as "etiquetas" que o CSS usa para dar estilo).
- `.add(...)` **cola mais uma etiqueta** no balão.
- `lugar.nivel` é a palavra que diz o lugar: `"casa"`, `"ubs"`, `"upa"` ou `"emergencia"`.
- O `+` **junta os textos**: `"conversa__fim--" + "upa"` vira `"conversa__fim--upa"`.
- Comparação: é como colar uma **etiqueta colorida numa pasta**. O JavaScript só cola a etiqueta com o nome do lugar; quem pinta da cor certa é o CSS (`.conversa__fim--upa { --cor: var(--upa); }`).
- **O caminho:** a conversa acaba → `balaoDoFim` monta o balão → cola a etiqueta do lugar → o balão entra na tela com a classe `balao--novo` → o CSS vê as duas etiquetas e roda a animação com a cor certa.

### Como funciona (CSS)
- `--cor` é uma **variável**: cada etiqueta de lugar troca o valor dela, e a faixa e o brilho usam `var(--cor)`.
- O brilho é uma sombra (`box-shadow`) que começa colada no balão, com a cor a 45%, e cresce até 16px ficando transparente. `color-mix(...)` mistura a cor do lugar com "transparente".
- A cascata usa `:nth-child(2)`, `:nth-child(3)`... (o 2º filho, o 3º filho...) com **atrasos** (`animation-delay`) cada vez maiores.
- O botão do SAMU tem **duas animações juntas**, separadas por vírgula: `entrar` (uma vez) e `anel-192` (para sempre), que começa depois que ele já entrou.
- Quem desliga as animações no celular vê tudo pronto, sem movimento.

### Testes
- Navegador automático (Chromium):
  - conversa até o fim pelo caminho "mal emocionalmente": o balão rodou `resultado-chega` e `resultado-brilho`, e os botões entraram com 0,45s e 0,55s de atraso.
  - resultado de mentira "UPA": o balão ganhou a etiqueta `conversa__fim--upa`, com a faixa laranja-escura e o brilho (foto 33).
  - tela de emergência: no meio da animação só a Annie e o título tinham aparecido (foto 34); no fim, tudo estava na tela e o 192 continuava pulsando.
  - nenhum erro na página.
- Falta testar **no meu celular**.

### O que aprendi
- Dá para colocar **duas animações** no mesmo elemento, separadas por vírgula, cada uma com seu tempo.
- O JavaScript só precisa "etiquetar"; a parte visual fica toda no CSS.

## 17/12/2026 — Menu animado (escolhido por mim)

### Onde mudou
- `css/app.css` (bloco novo "menu animado", no fim). **Só CSS**, nada de JavaScript desta vez.
- Foto: `docs/esbocos/35-menu-com-pontinho.png` (e `esboco-45` na pasta Esboços)

### O que mudou
1. **O menu chega subindo** quando aparece (depois da tela do nome), com uma molinha no fim.
2. **O item da tela aberta** (Início, Mapa ou Ficha) dá um **pulinho** e ganha um **pontinho** creme embaixo.
3. **A Annie do meio dá um tchauzinho** (balança para os lados) a cada 6 segundos, chamando para conversar. Na tela da conversa ela fica **quieta**, porque já está conversando.

### Como funciona (CSS)
- **Subindo:** o menu já usava `transform: translateX(-50%)` para ficar no meio da tela. A animação começa com `translate(-50%, 120%)` (no meio, mas **escondido lá embaixo**) e termina em `translateX(-50%)` (no lugar). Se eu esquecesse o `-50%`, o menu ia "pular" para o lado durante a animação.
- **Só uma vez:** o menu fica escondido (`display: none`) na tela do nome. Quando ele aparece, a animação roda. Trocar de tela depois não esconde o menu, então ela não repete.
- **Pontinho:** é um `::after` (um "pedacinho extra" que o CSS cria sem precisar mexer no HTML) com `scale: 0` (tamanho zero, invisível). No item aceso ele vira `scale: 1`, com a molinha.
- **Pulinho:** a animação `item-pula` sobe o ícone 6px e volta. Ela roda quando a regra "esta tela está aberta" começa a valer.
- **Tchauzinho:** a animação dura 6 segundos, mas a Annie só se mexe nos primeiros 12% (menos de 1 segundo). No resto do tempo ela fica parada. É assim que se faz um movimento "de vez em quando" só com CSS.
- Usei `translate` e `rotate` (separados), em vez de `transform`, para não brigar com outras animações, como no toque nos botões.

### Um erro no caminho
- Primeiro dei à animação da Annie o nome `annie-chama`, mas já existia uma **classe** com esse nome (o pedaço da tela inicial). Funcionaria, mas ia confundir. Troquei para `annie-tchau`.

### Testes
- Navegador automático (Chromium):
  - menu: no começo estava passando um pouquinho do lugar (a molinha) e depois parou certinho;
  - pontinho: aceso no Início (tamanho 1) e apagado no Mapa (0); depois de tocar no Mapa, o ícone dele estava no meio do pulinho (subido 6px);
  - Annie: acenando no mapa e parada na conversa;
  - nenhum erro na página.
- Falta testar **no meu celular**.

### O que aprendi
- Um movimento "de vez em quando" se faz com uma animação longa que só se mexe num pedacinho do tempo.
- O `::after` cria um enfeite sem mexer no HTML.

## 17/12/2026 — Topo do site com os três pontinhos (ideia minha)

### Onde mudou
- `index.html` (o botão dos três pontinhos no topo e um `id` na lista de links)
- `css/site.css` (bloco "topo em tela estreita" e ajustes do celular)
- `js/site.js` (abrir e fechar a lista, no fim)
- Fotos: `docs/esbocos/36-site-lista-nos-pontinhos.png` e `37-site-pontinhos-no-celular.png` (e `esboco-46` e `esboco-47` na pasta Esboços)

### O problema (eu percebi)
- Dividindo a tela em duas, os links do topo ("O Souin", "Como funciona", "A Annie"...) ficavam **espremidos**, quebrando em duas linhas. Numa tela ainda menor, eles **sumiam**.
- Medi: eles começam a apertar perto de **1150px** de largura e sumiam abaixo de **1000px**.

### O que mudou
- Abaixo de **1150px**, os links saem do topo e aparece um botão de **três pontinhos** (⋮) no canto direito.
- Tocando nele, abre uma **lista** (um cartão) com O Souin, Como funciona, A Annie, Resumo e Mapa. A seção onde a pessoa está fica com fundo bege.
- A lista **fecha** sozinha quando a pessoa escolhe uma seção, toca fora dela ou aperta **Esc**.
- No celular, para tudo caber numa linha só:
  - os botões não quebram mais o texto em duas linhas;
  - os espaços ficaram um pouco menores;
  - **até 420px** de largura, a palavra "Souin" do lado do logo fica escondida. O logo "SU." continua, e o título grande logo abaixo diz "Souin". O leitor de tela ainda lê o nome.

### Como funciona (JavaScript), linha por linha

```js
var topo = document.querySelector(".topo");
var botaoMais = document.querySelector(".topo__mais");
```
- `document.querySelector(".topo")` **procura na página** o primeiro elemento com a classe `topo` (o cabeçalho) e guarda numa caixinha chamada `topo`.
- Mesma coisa para o botão dos três pontinhos, guardado em `botaoMais`.
- Comparação: é como **apontar com o dedo** "esse aqui" antes de mexer nele.

```js
function abrirLista(abrir) {
  topo.classList.toggle("topo--aberto", abrir);
  botaoMais.setAttribute("aria-expanded", abrir ? "true" : "false");
}
```
- `function abrirLista(abrir)` cria uma **receita** que recebe um "sim ou não" (`abrir`): `true` = abrir, `false` = fechar.
- `classList.toggle("topo--aberto", abrir)`: **cola** a etiqueta `topo--aberto` no topo se `abrir` for sim, e **descola** se for não. O CSS mostra a lista só quando essa etiqueta está colada.
- `setAttribute("aria-expanded", ...)` escreve no botão se a lista está aberta (`"true"`) ou fechada (`"false"`). Isso serve para o **leitor de tela** avisar quem não enxerga, e o CSS também usa para deixar o botão com fundo bege enquanto está aberto.
- `abrir ? "true" : "false"` é o "se/senão numa linha": se `abrir` for sim, escreve `"true"`; senão, `"false"`.

```js
botaoMais.addEventListener("click", function () {
  abrirLista(!topo.classList.contains("topo--aberto"));
});
```
- `addEventListener("click", ...)`: "**quando** clicarem no botão, faça isto".
- `topo.classList.contains("topo--aberto")` pergunta: "a etiqueta de aberto **está** colada?". Responde sim ou não.
- O `!` **inverte** a resposta. Se está aberta (sim), vira não, e a lista fecha. Se está fechada (não), vira sim, e a lista abre.
- Comparação: é um **interruptor de luz**. Cada toque troca o estado.

```js
document.addEventListener("click", function (evento) {
  if (evento.target.closest(".topo__links a") || !evento.target.closest(".topo")) {
    abrirLista(false);
  }
});
```
- Agora quem escuta o clique é a **página inteira** (`document`).
- `evento.target` é **onde exatamente** a pessoa clicou.
- `.closest(".topo__links a")` sobe "de pai em pai" procurando um link da lista. Se achar, a pessoa clicou numa seção.
- `!evento.target.closest(".topo")`: "o clique **não** foi dentro do topo", ou seja, foi **fora**.
- `||` quer dizer **"ou"**: se clicou numa seção **ou** fora do topo → fecha a lista (`abrirLista(false)`).
- Clicar nos três pontinhos não entra nessa regra (é dentro do topo e não é um link), então quem cuida dele é o interruptor de cima.

```js
document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape") abrirLista(false);
});
```
- `keydown` = "quando apertarem **uma tecla**".
- `evento.key` diz **qual** tecla. Se for `"Escape"` (a tecla Esc), fecha a lista.

### O caminho
1. A tela fica com menos de 1150px → o CSS esconde os links e mostra os três pontinhos.
2. A pessoa toca nos pontinhos → o interruptor vê que está fechada → `abrirLista(true)` → cola `topo--aberto` → o CSS mostra a lista, com uma animaçãozinha descendo.
3. A pessoa toca em "A Annie" → a página escuta o clique, vê que foi num link da lista → `abrirLista(false)` → a lista some e a página desce até a Annie.

### Testes
- Navegador automático (Chromium), em várias larguras (1400, 1151, 1150, 1000, 600, 560, 500, 460, 430, 421, 400, 360 e 320px):
  - acima de 1150px: os links no topo, sem pontinhos;
  - de 1150px para baixo: os pontinhos aparecem e os links somem do topo;
  - o topo ficou com **uma linha só (81px) em todas as larguras** e nada escorrega para o lado.
- Abre ao tocar; fecha ao escolher "A Annie" (a página foi até a Annie), ao apertar Esc e ao clicar fora.
- Nenhum erro na página.

### Um erro no caminho
- Na primeira versão, no celular de 360px, o "Abrir o app" quebrou em duas linhas e o botão do 192 ficou espremido, porque os pontinhos ocupavam espaço. Medi quanto faltava (uns 60px) e fiz os ajustes do celular.

### O que aprendi
- Os três pontinhos (ou as três listrinhas, o "hambúrguer") são o jeito comum de guardar um menu quando a tela é pequena.
- `aria-expanded` avisa o leitor de tela se o menu está aberto ou fechado.
- Antes de ajustar, **medir**: saber quantos pixels faltam evita ficar no chute.

## 17/12/2026 — Ficha animada (escolhido por mim)

### Onde mudou
- `css/app.css` (bloco novo "ficha animada", no fim)
- `js/ficha.js` (duas linhas na receita `contarPartes`)
- Fotos: `docs/esbocos/38-ficha-abrindo.png` e `39-ficha-parte-feita.png` (e `esboco-48` e `esboco-49` na pasta Esboços)

### O que mudou
1. **Ao abrir a ficha:** a Annie chega com uma molinha, o balão sai dela e os cartões entram **um depois do outro**.
2. **Parte preenchida:** o ícone do cartão (que já ficava verde) dá um **pulinho** e ganha um **selinho ✓** no cantinho.
3. **Ficha completa (10 de 10):** um **brilho** passa duas vezes pela barra de progresso.
4. **Ficha completa:** o botão **Salvar ficha** dá um pulinho, chamando para salvar.

### Como funciona (JavaScript), as duas linhas novas

```js
  // tudo preenchido: o CSS faz um brilho passar pela barra
  progresso.classList.toggle("progresso--completo", feitas === grupos.length);
```
- Essas linhas ficam dentro de `contarPartes`, a receita que já contava quantas partes estão preenchidas. Ela roda **toda vez** que a pessoa marca, desmarca ou escreve algo.
- `feitas` é quantas partes estão preenchidas. `grupos.length` é quantas partes existem (10).
- `feitas === grupos.length` pergunta: "**preencheu todas?**". Responde sim (`true`) ou não (`false`).
- `progresso.classList.toggle("progresso--completo", ...)`: se a resposta for sim, **cola** a etiqueta `progresso--completo` na barra; se for não, **descola**.
- Por que precisa de JavaScript? O CSS não sabe **contar**. Ele não consegue perguntar "a barra está em 100%?". Então o JavaScript conta e cola a etiqueta, e o CSS só olha a etiqueta.
- Comparação: é como o **professor que corrige a prova** (JavaScript) e cola uma estrelinha. Quem pinta a estrelinha bonita é o CSS.
- **O caminho:** a pessoa preenche a última parte → `aoMudar` → `contarPartes` conta 10 de 10 → cola `progresso--completo` → o CSS faz o brilho passar na barra e o botão Salvar dá o pulinho. Se ela apagar alguma coisa, conta 9 → descola a etiqueta.

### Como funciona (CSS)
- **Cascata ao abrir:** `#ficha:target` quer dizer "quando a ficha é a tela aberta". `:nth-of-type(1)`, `(2)`, `(3)` são o 1º, 2º e 3º cartão, cada um com um atraso maior. Os outros cartões, que ficam lá embaixo, entram todos juntos com o último atraso.
- **Selinho ✓:** é um `::after` (pedacinho extra criado pelo CSS) com `scale: 0` (invisível). Quando a parte é preenchida, vira `scale: 1`, com molinha.
- **Pulinho do ícone:** a animação roda quando a regra "esta parte está preenchida" (a mesma que já deixava o ícone verde) começa a valer. Enquanto a pessoa continua escrevendo, ela não repete.
- **Brilho da barra:** é uma faixa clarinha (um `linear-gradient`) em cima do verde, que anda da esquerda para a direita (`background-position` de -100% a 200%). O `2` na animação faz passar **duas vezes**.
- Quem desliga as animações no celular vê tudo pronto, sem movimento.

### Testes
- Navegador automático (Chromium):
  - ao abrir: no meio da animação, a Annie e o balão já estavam lá e o primeiro cartão estava entrando (foto 38);
  - escrevendo "Maria" no nome: o ícone estava no meio do pulinho (1,25 do tamanho) e depois o ✓ apareceu (foto 39);
  - preenchendo as 10 partes: o texto ficou "10 de 10 partes", a barra ganhou `progresso--completo` com o brilho e o botão Salvar fez o pulinho;
  - nenhum erro na página.
- Falta testar **no meu celular**.

### O que aprendi
- O CSS não sabe contar. Quando a animação depende de um número ("preencheu tudo?"), o JavaScript conta e só cola uma etiqueta.

## 17/12/2026 — Números úteis no início (ideia minha)

### Onde mudou
- `app.html` (tela de início, embaixo do cartão da Annie)
- `css/app.css` (bloco novo "números úteis", no fim)
- Foto: `docs/esbocos/40-numeros-uteis.png` (e `esboco-50` na pasta Esboços)

### O que mudou
- Era uma ideia que eu tinha deixado para depois. Agora a tela de início tem **"Números úteis"**: quatro cartões, dois por linha, que **ligam ao serem tocados**:
  - **192 SAMU**: urgência médica (vermelho)
  - **193 Bombeiros**: acidentes e resgate
  - **188 CVV**: apoio emocional, 24h
  - **136 Disque Saúde**: dúvidas sobre o SUS
- Cada um tem uma **faixa colorida** do lado e o número grande na mesma cor. As cores são as mesmas dos lugares do app (vermelho da emergência, laranja-escuro da UPA, azul da UBS e verde de "cuidar em casa").
- Os cartões **entram um depois do outro**, logo depois da Annie, e **afundam ao toque**, como os outros botões.

### Como funciona (HTML e CSS, sem JavaScript)
- Cada cartão é um link com `href="tel:192"`. O `tel:` faz o celular **abrir a ligação** com o número já digitado. É o mesmo truque que o botão do SAMU já usava.
- `grid-template-columns: 1fr 1fr` = **duas colunas do mesmo tamanho** (`1fr` = "uma parte do espaço").
- A cor de cada cartão vem de uma variável `--cor`: a classe `numero--samu` troca para vermelho, `numero--cvv` para azul etc. A faixa e o número usam essa mesma cor.

### Testes
- Navegador automático (Chromium), em 400, 360 e 320px:
  - os 4 cartões ligam para o número certo (`tel:192`, `tel:193`, `tel:188`, `tel:136`);
  - nada escorrega para o lado;
  - rolando até o fim, o último cartão fica **acima do menu** (não fica escondido atrás dele);
  - em 320px os textos quebram em duas linhas, mas cabem;
  - nenhum erro na página.
- Falta testar **no meu celular**, tocando de verdade para ver se abre a ligação.

### O que aprendi
- Nem tudo precisa de JavaScript: um link `tel:` já faz o celular ligar.

## 17/12/2026 — Apagar um atendimento do histórico por vez (pedido meu)

### Onde mudou
- `js/historico.js` (a receita `apagarDoHistorico`, a receita `botaoLixeira` e a linha que monta cada item)
- `css/app.css` (linha do histórico, a lixeira e a animação de sair)
- Foto: `docs/esbocos/41-historico-lixeira.png` (e `esboco-51` na pasta Esboços)

### O que mudou
- Antes só dava para **apagar tudo** ("Apagar histórico").
- Agora cada atendimento tem uma **lixeira** do lado. Tocando nela, o app pergunta **"Apagar este atendimento?"**. Se a pessoa confirmar, **só aquele** sai: a linha desliza para o lado e some.
- O "Apagar histórico" continua lá, para apagar tudo de uma vez.
- Para quem usa leitor de tela, cada lixeira diz **qual** atendimento apaga, por exemplo "Apagar o atendimento de 16/12/2026, UPA Centro".

### Como funciona (JavaScript), linha por linha

**1. Apagar só um da lista guardada**

```js
function apagarDoHistorico(id) {
  var lista = lerHistorico().filter(function (item) { return item.id !== id; });
  gravarHistorico(lista);
}
```
- Cada atendimento guardado tem um `id`, um **número de etiqueta** diferente (já existia, criado pelo `novoIdAtendimento`).
- `lerHistorico()` pega a lista guardada no celular.
- `.filter(...)` é a **peneira**: passa por cada item e só deixa ficar os que respondem "sim".
- A pergunta é `item.id !== id`: "a etiqueta deste item é **diferente** da que eu quero apagar?". `!==` quer dizer **"diferente de"**.
  - Os outros itens respondem "sim" (são diferentes) e **ficam**.
  - O item a apagar responde "não" (é igual) e **sai**.
- `gravarHistorico(lista)` guarda a lista nova no celular, já sem aquele item.
- Comparação: é como **tirar uma ficha de um fichário** pelo número dela. As outras continuam no lugar.

**2. A lixeira de cada linha**

```js
function botaoLixeira(item, linha) {
```
- Uma receita que **fabrica** a lixeira de um atendimento. Ela recebe o `item` (o atendimento) e a `linha` (o pedaço da tela onde ele aparece).

```js
  var lixeira = document.createElement("button");
  lixeira.type = "button";
  lixeira.className = "historico__lixeira";
```
- `document.createElement("button")` **cria um botão novo** (ainda fora da tela).
- `type = "button"` diz que é um botão comum (não envia formulário).
- `className` cola a etiqueta que o CSS usa para desenhar a lixeira.

```js
  lixeira.setAttribute("aria-label", "Apagar o atendimento de " + soData(item.dados.data) + ", " + ondeFoi(item.dados.lugar));
```
- `aria-label` é o **nome que o leitor de tela fala**, já que a lixeira é só um desenho, sem texto.
- O `+` junta os pedaços: "Apagar o atendimento de " + "16/12/2026" + ", " + "UPA Centro".
- `soData` e `ondeFoi` são receitas que já existiam: uma pega só a data, a outra só o nome do lugar.

```js
  lixeira.innerHTML = '<svg ...><path d="..." /></svg>';
```
- Coloca **o desenho da lixeira** dentro do botão. O `d="..."` são as linhas do desenho (a tampa, o balde e os risquinhos).
- Aqui pode usar `innerHTML` sem perigo, porque o desenho é **fixo**, escrito por nós. Os textos que vêm do histórico continuam entrando com `textContent`, que é o jeito seguro.

```js
  lixeira.addEventListener("click", function () {
    if (!confirm("Apagar este atendimento?")) return;
```
- "**Quando** tocarem na lixeira, faça isto."
- `confirm(...)` abre a **caixinha de pergunta** do celular, com "OK" e "Cancelar". Responde sim (OK) ou não (Cancelar).
- `!` inverte: se a pessoa **cancelou**, `return` **para tudo aqui**, e nada é apagado.

```js
    apagarDoHistorico(item.id);
```
- Chama a receita da peneira, com a etiqueta **deste** atendimento.

```js
    linha.classList.add("historico__linha--saindo");
```
- Cola na linha a etiqueta que faz o CSS **deslizar a linha para o lado e apagar** (a animação `linha-sai`, de 0,3 segundo).

```js
    setTimeout(montarHistorico, 300);
  });
  return lixeira;
}
```
- `setTimeout(receita, 300)` = "**espere 300 milésimos** (0,3 segundo) e depois rode `montarHistorico`".
- Por quê esperar? Para dar tempo da animação acontecer **antes** de a lista ser montada de novo (já sem o item).
- Comparação: é como o **timer do micro-ondas**. Você aperta agora, e ele faz a coisa depois.
- **Por que `setTimeout` e não "esperar a animação acabar"?** Quem desliga as animações no celular não tem animação nenhuma, então "esperar acabar" ficaria esperando **para sempre**. O timer funciona nos dois casos.
- `return lixeira` **entrega** o botão pronto para quem pediu.

**3. Onde a lixeira entra**

```js
    var linha = document.createElement("li");
    linha.className = "historico__linha";
    linha.append(botao, botaoLixeira(item, linha));
```
- Cada atendimento é um item de lista (`li`).
- `append(botao, botaoLixeira(...))` coloca **dois botões** dentro da linha: o atendimento (que reabre o resumo, como antes) e, do lado, a lixeira fabricada pela receita.

### O caminho
1. A pessoa abre o histórico → `montarHistorico` monta uma linha para cada atendimento, cada uma com sua lixeira.
2. Toca na lixeira do de 16/12 → aparece "Apagar este atendimento?".
3. **Cancelar** → nada acontece.
4. **OK** → `apagarDoHistorico("b2")` tira ele da lista guardada → a linha desliza e some → depois de 0,3 s a lista é montada de novo, só com os que sobraram.
5. Se não sobrar nenhum → aparece a mensagem de histórico vazio e o "Apagar histórico" some (isso já existia).

### Testes
- Navegador automático (Chromium), com 3 atendimentos **fictícios** (UBS Vila Nova, UPA Centro, Cuide em casa):
  - **Cancelar** na lixeira da UPA: os 3 continuaram;
  - **OK** na lixeira da UPA: a linha ganhou a animação de sair e, depois, sobraram só UBS Vila Nova e Cuide em casa, na tela **e** no que fica guardado no celular;
  - apagando os outros dois: a lista ficou vazia, a mensagem de vazio apareceu e o "Apagar histórico" sumiu;
  - o nome da lixeira para o leitor de tela saiu certo: "Apagar o atendimento de 16/12/2026, UPA Centro";
  - nenhum erro na página.
- Falta testar **no meu celular**.

### O que aprendi
- Para apagar um item de uma lista, a gente não "arranca" ele: **peneira** a lista e guarda só os que ficam (`filter`).
- `setTimeout` espera um tempinho antes de fazer algo. Ajuda quando a gente quer que a animação aconteça primeiro.

## 17/12/2026 — Histórico no menu, no lugar do 192 (ideia minha)

### Onde mudou
- `app.html` (o último item do menu de baixo)
- `css/app.css` (as regras do item aceso, do pontinho e do pulinho ganharam o Histórico)
- Foto: `docs/esbocos/42-menu-com-historico.png` (e `esboco-52` na pasta Esboços)

### O problema (eu percebi)
- O **histórico** ficava escondido: só dava para chegar nele pelo botão que aparece depois de salvar a ficha.
- Ao mesmo tempo, o **192** aparecia **três vezes** na tela inicial: na pílula vermelha do topo, no cartão dos números úteis e no menu de baixo.

### O que mudou
- No menu de baixo, o item **"192"** virou **"Histórico"**, com um ícone de relógio com uma setinha voltando (o desenho comum de "histórico").
- Ele funciona como os outros itens: quando o histórico está aberto, o item fica **aceso**, ganha o **pontinho** embaixo e dá o **pulinho**.
- O 192 continua fácil de achar: a **pílula vermelha** no topo do início, o cartão **192 SAMU** dos números úteis e os botões de ligar nos resultados de emergência.
- O botão "Ver histórico de atendimentos" da ficha continua lá também.

### Como funciona (HTML e CSS, sem JavaScript)
- O link do item trocou de `href="tel:192"` (ligar) para `href="#historico"` (abrir a tela do histórico).
- As regras do item aceso diziam "se a tela aberta é o Início, acende o item do Início", e o mesmo para o Mapa e a Ficha. Acrescentei a mesma regra para o Histórico, nas três partes: a cor, o pontinho (`::after`) e o pulinho do ícone (`svg`).

### Testes
- Navegador automático (Chromium), em 400 e 320px:
  - a palavra "Histórico" cabe no menu (até no celular de 320px);
  - tocando nele, abre a tela do histórico;
  - o item fica aceso (cor creme) e com o pontinho;
  - nenhum erro na página.

### O que aprendi
- Um mesmo botão repetido em vários lugares ocupa espaço que poderia ser de outra coisa importante.

## 17/12/2026 — Revisão do roteiro das perguntas (escolhido por mim)

### Onde mudou
- `js/conversa.js` (as falas das perguntas "queixas", "desde" e "força", e o final de crise)
- `js/resumo.js` (a regra que escolhe o lugar, na receita `escolherNivel`)
- `app.html` (duas frases: na tela do nome e no início)

### O que a revisão achou
- O roteiro estava bem montado: pergunta dos **sinais de alerta antes** de tudo, o caminho emocional pergunta com cuidado sobre **risco de vida** e oferece o CVV (188) e o 192, e bebês e idosos nunca recebem "cuide-se em casa".
- Foram encontrados 6 pontos. **Escolhi fazer 4** (os textos e a regra das semanas). Os outros dois ficaram para pensar (ver Próximas ideias).

### O que mudou
1. **Para outra pessoa:** quando o atendimento é "Para outra pessoa", a Annie agora diz "O que **essa pessoa** está sentindo?", "Desde quando **essa pessoa** sente isso?" e "Quão forte está o que **essa pessoa** sente?". Antes ela falava "você" mesmo assim.
2. **Palavras neutras:**
   - "Você não precisa passar por isso **sozinho**" → "Você não precisa passar por isso **sem ajuda**".
   - "o melhor lugar para você **ser atendido**" e "o lugar certo para **ser atendido**" → "para **o seu atendimento**".
3. **Perguntas mais naturais:** "Desde quando?" → "Desde quando você sente isso?"; "E a força do que você sente?" → "Quão forte está o que você sente?".
4. **Regra nova: sintoma que dura semanas vai para a UBS.** Antes, quem marcava "Há semanas" + "Leve" + "Igual" recebia "Cuide-se em casa". Agora recebe "Procure a UBS", com o motivo "O que você sente já dura semanas: vale uma consulta na UBS". Se estiver **forte**, continua indo para a UPA (a regra do "forte" vem antes).

### Como funciona (JavaScript)

**As falas que mudam conforme a pessoa**

```js
  queixas: {
    fala: function (r) {
      return (r.quem === "outra" ? "O que essa pessoa está sentindo?" : "O que você está sentindo?") + " Pode tocar em mais de um.";
    },
```
- Antes, `fala` era um **texto fixo** (entre aspas). Agora é uma **receita** (`function`) que monta o texto na hora.
- `r` são as **respostas anteriores** da conversa. `r.quem` é o que a pessoa respondeu em "Para quem é o atendimento?": `"mim"` ou `"outra"`.
- `r.quem === "outra" ? A : B` é o "se/senão numa linha": se for para outra pessoa, usa a frase A; senão, a frase B.
- O `+` junta o pedaço que é igual nos dois casos (" Pode tocar em mais de um.").
- A pergunta da idade **já funcionava assim** ("Quantos anos essa pessoa tem?"). Só copiei a mesma ideia para as outras.
- Comparação: é como um **formulário com espaço em branco**: "O que ____ está sentindo?". A receita preenche o espaço com "você" ou "essa pessoa".

**A regra das semanas**

```js
  var desde = valoresMarcados("queixa-desde")[0] || "";
```
- `valoresMarcados("queixa-desde")` pega o que está marcado em "Desde quando" na ficha (vem numa lista).
- `[0]` pega **o primeiro** da lista (só dá para marcar um).
- `|| ""` = "se não tiver nada marcado, usa um texto vazio" (para não dar erro depois).

```js
  if (desde === "Há semanas") {
    return ["ubs", "O que você sente já dura semanas: vale uma consulta na UBS."];
  }
```
- "Se marcou **Há semanas**, a resposta é **UBS**, com esse motivo."
- `return` **termina a receita na hora**: as regras de baixo (inclusive a do "cuide-se em casa") nem são olhadas.
- **A ordem importa.** A receita olha do mais grave para o mais leve: sinais de alerta (192) → forte (UPA) → machucado (UPA) → **semanas (UBS)** → leve (casa) → o resto (UBS). Coloquei a regra das semanas **antes** do "leve", senão o "leve" ganharia primeiro.
- Comparação: é como uma **fila de perguntas no posto**: a primeira que responder "sim" decide.

### Testes
- Falas no caso "para mim" e "para outra pessoa": saíram certas nos dois.
- Conversa de verdade pelo caminho "Para outra pessoa" (Rosa, 72 anos): a Annie perguntou "O que essa pessoa está sentindo?".
- Regra, com tosse e pessoa de 30 anos (dados fictícios):
  - há semanas, leve, igual → **UBS** (antes era casa)
  - há 1 ou 2 dias, leve, igual → **casa** (continua igual)
  - há semanas, **forte** → **UPA** (o forte vem antes)
  - há 3 dias ou mais, leve, piorando → UBS
  - há semanas, leve, melhorando, 70 anos → UBS
- Nenhum erro na página.

### O que aprendi
- Num roteiro de saúde, a **ordem** das regras decide tudo: a primeira que bate ganha.
- Um texto fixo pode virar uma receita quando precisa mudar conforme a resposta.

## 17/12/2026 — Ficha que abre e fecha (ideia minha)

### Onde mudou
- `js/ficha.js` (parte nova "cada parte da ficha abre e fecha" e uma linha na `contarPartes`)
- `css/app.css` (bloco novo "ficha que abre e fecha", no fim)
- Fotos: `docs/esbocos/43-ficha-abre-e-fecha.png` e `44-ficha-queixas-aberta.png` (e `esboco-53` e `esboco-54` na pasta Esboços)

### O problema (eu percebi)
- A ficha estava boa, mas as opções de marcar (as pílulas) estavam **desorganizadas**. Só a parte de **Queixas** tinha **27 pílulas** e mais de **1.200px** de altura (quase duas telas de celular). A ficha inteira passava de **5.000px**.

### O que eu escolhi
- Entre 4 jeitos (grupos com título, grade arrumada, grupos + grade, abrir e fechar), **escolhi o "abrir e fechar"**: todas as opções continuam, mas cada parte começa **fechada**.

### O que mudou
- Cada parte da ficha mostra só **o ícone, o título, um resumo e uma setinha**.
  - O resumo é **o que já foi marcado ou escrito**, por exemplo "Maria, 30", "O+" ou "Febre, Tosse, Há 1 ou 2 dias, Leve". Se não couber, termina em "...".
  - Sem nada preenchido, aparece "Toque para preencher".
- **Tocando no título**, a parte abre (o conteúdo desce suave) e a setinha vira para cima. Tocando de novo, fecha.
- **Só uma parte fica aberta por vez**: abrir uma fecha a outra. Assim a ficha não vira uma lista enorme.
- Ao abrir, a tela **rola até o título** da parte. Ele para logo abaixo da barra de progresso, que não cobre o título.
- "Sobre você" já começa aberta.
- Fechada, a ficha toda ficou com uns **1.200px** (antes eram mais de 5.000px).
- Tudo o que já existia continua: o ícone fica verde com o ✓ quando a parte está preenchida, a barra "X de 10 partes", e a conversa com a Annie continua preenchendo a ficha (o resumo aparece sozinho).

### Como funciona (JavaScript), linha por linha

**1. O resumo de uma parte**

```js
function resumoDoGrupo(grupo) {
  var partes = [];
```
- Uma receita que recebe **uma parte** da ficha (`grupo`) e devolve um texto com tudo o que foi preenchido nela.
- `var partes = []` começa uma **lista vazia**, onde vamos juntando os pedaços.

```js
  grupo.querySelectorAll("input:checked").forEach(function (campo) {
    partes.push(campo.value);
  });
```
- `querySelectorAll("input:checked")` pega **todas as opções marcadas** dessa parte (as pílulas marcadas).
- `forEach` = "para cada uma delas".
- `partes.push(campo.value)` **coloca o valor** (por exemplo "Febre") no fim da lista.

```js
  grupo.querySelectorAll(CAMPOS).forEach(function (campo) {
    if (campo.value.trim() === "") return;
    partes.push(campo.tagName === "SELECT" ? campo.selectedOptions[0].textContent.trim() : campo.value.trim());
  });
```
- `CAMPOS` são os **campos de escrever** e as **listas de escolher** (já existia lá em cima no arquivo).
- `if (campo.value.trim() === "") return;` = "se o campo está **vazio**, pula ele" (o `return` aqui só pula **este** campo e vai para o próximo).
- Se o campo é uma **lista de escolher** (`SELECT`), pega o **texto** da opção escolhida (o que a pessoa vê). Senão, pega **o que foi escrito**.

```js
  return partes.join(", ");
}
```
- `join(", ")` **junta a lista num texto só**, com vírgula entre os pedaços: `["Febre", "Tosse"]` vira `"Febre, Tosse"`.
- Comparação: é como fazer a **lista de compras** olhando o carrinho: anota o que está lá dentro, separado por vírgula.

**2. Atualizar todos os resumos**

```js
function atualizarResumos() {
  grupos.forEach(function (grupo) {
    var resumo = grupo.querySelector(".ficha__resumo");
    if (resumo) resumo.textContent = resumoDoGrupo(grupo) || "Toque para preencher";
  });
}
```
- Para **cada parte**, acha o lugar do resumo e escreve nele o texto da receita de cima.
- `|| "Toque para preencher"` = "se o resumo veio **vazio**, escreve isso no lugar".
- `if (resumo)` evita erro caso o lugar do resumo ainda não exista.
- Essa receita é chamada dentro da `contarPartes`, que já rodava **toda vez** que algo muda na ficha. Então o resumo está **sempre em dia**, até quando é a conversa com a Annie que preenche.

**3. Abrir ou fechar uma parte**

```js
function abrirGrupo(grupo, abrir) {
  grupo.classList.toggle("ficha__grupo--aberto", abrir);
  grupo.querySelector(".ficha__abrir").setAttribute("aria-expanded", abrir ? "true" : "false");
}
```
- Mesmo jeito do menu dos três pontinhos do site: **cola ou descola** a etiqueta `ficha__grupo--aberto` (o CSS esconde o conteúdo das partes sem essa etiqueta) e avisa o **leitor de tela** se está aberta ou fechada (`aria-expanded`).

**4. Transformar o título num botão**

```js
grupos.forEach(function (grupo) {
  var legenda = grupo.querySelector("legend");
  var icone = legenda.querySelector(".ficha__icone");
  var nome = document.createElement("b");
  nome.textContent = legenda.textContent.trim();
```
- Para cada parte, pega o **título** (`legend`) e o **ícone** que já estava nele.
- Cria um `b` (texto em negrito) com o **nome** da parte, por exemplo "Queixas".

```js
  var resumo = document.createElement("span");
  resumo.className = "ficha__resumo";
  var textos = document.createElement("span");
  textos.className = "ficha__textos";
  textos.append(nome, resumo);
  var seta = document.createElement("span");
  seta.className = "ficha__seta";
  seta.setAttribute("aria-hidden", "true");
```
- Cria o lugar do **resumo** e uma caixinha (`textos`) com o nome **em cima** e o resumo **embaixo**.
- Cria a **setinha** (desenhada pelo CSS). `aria-hidden` = "o leitor de tela pode ignorar, é só enfeite".

```js
  var botao = document.createElement("button");
  botao.type = "button";
  botao.className = "ficha__abrir";
  botao.append(icone, textos, seta);
  legenda.replaceChildren(botao);
```
- Cria um **botão** e coloca dentro dele, nesta ordem: ícone, textos, setinha.
- `legenda.replaceChildren(botao)` **troca tudo** o que tinha no título por esse botão. Por que um botão? Porque assim dá para tocar, usar o teclado (Tab e Enter) e o leitor de tela entende que é algo que **abre**.
- Comparação: é como trocar a **etiqueta de uma gaveta** por uma etiqueta com **puxador**: continua dizendo o que tem dentro, mas agora dá para abrir.

```js
  botao.addEventListener("click", function () {
    var abrir = !grupo.classList.contains("ficha__grupo--aberto");
    grupos.forEach(function (outra) { abrirGrupo(outra, false); });
    abrirGrupo(grupo, abrir);
    if (abrir) grupo.scrollIntoView({ block: "start", behavior: "smooth" });
  });
  abrirGrupo(grupo, false);
});
abrirGrupo(grupos[0], true);
```
- **Quando tocar no título:**
  - `abrir` = o **contrário** de como está agora (o `!` inverte): fechada → vai abrir; aberta → vai fechar.
  - `grupos.forEach(... abrirGrupo(outra, false))` **fecha todas**.
  - `abrirGrupo(grupo, abrir)` abre (ou deixa fechada) **só esta**.
  - `scrollIntoView(...)` **rola a tela** até o começo da parte, devagar (`smooth`). Só quando abre.
- `abrirGrupo(grupo, false)` no fim: toda parte **começa fechada**.
- `abrirGrupo(grupos[0], true)`: a primeira parte (`[0]`, "Sobre você") **começa aberta**.
- Comparação: é um **armário com várias gavetas, onde só dá para abrir uma por vez**. Abrir uma empurra as outras de volta.

### O caminho
1. A página carrega → cada título vira um botão, todas as partes fecham e "Sobre você" abre.
2. A pessoa toca em "Queixas" → todas fecham, Queixas abre e a tela rola até ela.
3. Ela marca "Febre" → `aoMudar` → `contarPartes` → `atualizarResumos` → o resumo de Queixas vira "Febre".
4. Ela toca em "Tipo de sangue" → Queixas fecha (mostrando "Febre" no resumo) e Tipo de sangue abre.

### Como funciona (CSS)
- `.ficha__grupo:not(.ficha__grupo--aberto) > :not(legend) { display: none; }` = "nas partes **sem** a etiqueta de aberta, esconde tudo **menos o título**". O `:not(...)` quer dizer "que **não** é".
- A **setinha** é um quadradinho com só duas bordas (direita e de baixo) girado 45°: vira um "v". Aberta, gira para 225°: vira um "^".
- O resumo usa `text-overflow: ellipsis` para terminar em "..." quando não cabe numa linha.

### Testes
- Navegador automático (Chromium):
  - ficha com tudo fechado: uns **1.200px** (antes, mais de 5.000px);
  - tocando em "Queixas": só ela ficou aberta;
  - marcando Febre, Tosse, Há 1 ou 2 dias e Leve: o resumo mostrou "Febre, Tosse, Há 1 ou 2 dias, Leve";
  - escrevendo Maria e 30: o resumo de "Sobre você" mostrou "Maria, 30";
  - escolhendo O+: o resumo do sangue mostrou "O+";
  - os ícones das partes preenchidas ficaram verdes com o ✓, e a barra mostrou "3 de 10 partes";
  - nenhum erro na página.
- Falta testar **no meu celular**.

### O que aprendi
- Um "acordeão" (partes que abrem e fecham) deixa uma tela comprida organizada **sem tirar nenhuma opção**.
- Dá para criar botões pelo JavaScript e trocar o conteúdo de um elemento com `replaceChildren`.

## 17/12/2026 — Publiquei as novidades na Vercel (decidido por mim)

### O que mudou
- Eu tinha decidido publicar só no fim de semana, mas **resolvi publicar hoje à noite**.
- Foram para o ar (em https://souin.vercel.app) todas as mudanças do dia: voz da Annie, animações (toque nos botões, resultado, menu, ficha), números úteis, topo do site com os três pontinhos, lixeira no histórico, Histórico no menu, revisão do roteiro e a ficha que abre e fecha.
- O GitHub também recebeu tudo (repositório ainda **privado**).

### Testes
- No site no ar: `app.html` e `index.html` abrem (código 200), o diário **não** aparece (404, como deve ser), e o app no ar já tem a ficha que abre e fecha e o Histórico no menu.

### O que continua para o fim de semana
- Deixar o app **instalável** (PWA), a HostGator e deixar o GitHub **público**.

## 17/12/2026 — Nada cortando nos celulares da página de apresentação (eu percebi)

### Onde mudou
- `css/app.css` (bloco novo "telas bem estreitas", no fim)
- `app.html` (o texto "Ler tudo" ganhou uma etiqueta própria)
- Fotos: `docs/esbocos/45-celular-estreito-conversa.png` e `46-celular-estreito-mapa.png` (e `esboco-55` e `esboco-56` na pasta Esboços)

### O problema (eu percebi)
- Nos celulares de demonstração da página de apresentação, as coisas estavam **cortando**. O que eu vi primeiro: o **"Histórico"** do menu passava da barra verde.
- **Por quê:** esses celulares mostram o app de verdade com só **278px** de largura, menos que os celulares pequenos de verdade (320px), que era o menor tamanho que eu tinha testado.
- Olhando todas as telas nessa largura, achei **três** coisas cortando:
  1. **Menu:** "Histórico" passando da barra verde.
  2. **Mapa:** os filtros (Todas, UBS, UPA 24h, Hospital) saindo da tela, com o "UPA 24h" cortado.
  3. **Conversa:** o topo com o nome da Annie cortado em cima. A conversa rola sozinha para baixo quando chega mensagem nova, e o topo ia junto.

### O que mudou
1. **Menu (telas de até 340px):** a barra verde ficou um pouco mais larga, a Annie do meio um pouco menor (56px em vez de 64px) e os nomes um pouco menores. Agora "Histórico" cabe.
2. **Mapa (telas de até 360px):** os filtros **quebram em duas linhas** em vez de sair da tela. Assim todos aparecem.
3. **Conversa (todas as telas):** o topo (voltar, Annie, "Ler tudo" e a barra "Pergunta 1 de 8") agora fica **grudado em cima**, como em todo app de chat. A conversa rola por baixo dele.
4. **Conversa (telas de até 300px):** o botão "Ler tudo" mostra **só o 🔊**, para caber numa linha. O leitor de tela continua lendo "Ler tudo".

### Como funciona (HTML e CSS, sem JavaScript)
- **`@media (max-width: 340px)`** = "só nas telas com **até** 340px de largura". As regras dentro dele não mudam nada nos celulares maiores.
- **`position: sticky; top: 0`** = "role junto com a página, mas **grude no topo** quando chegar lá". Precisa de um fundo (`background`), senão a conversa apareceria por trás do topo.
- **`flex-wrap: wrap`** = "se não couber numa linha, **quebra para a linha de baixo**", como as palavras num texto.
- O "Ler tudo" ganhou uma etiqueta própria (`<span class="conversa__ler-texto">`) só para o CSS poder escondê-lo nas telas bem estreitas, deixando o 🔊 visível. Ele fica escondido **só para os olhos** (o mesmo truque do "so-leitor"): o leitor de tela ainda lê.

### Testes
- Navegador automático (Chromium), nas larguras 278px (a dos celulares de demonstração), 320px e 400px, nas telas Início, Conversa e Mapa:
  - "Histórico" dentro da barra verde em todas;
  - nada passa da largura da tela;
  - o topo da conversa fica no alto (posição 0), mesmo depois de a conversa rolar;
  - nenhum erro na página.
- Antes também conferi Nome, Ficha, Histórico e Emergência em 278px: não tinham nada cortando.

### O que aprendi
- Os celulares da página de apresentação são **menores** que um celular de verdade. Testar só em 320px não bastava.
- `position: sticky` é o jeito de fazer um topo que gruda sem tirar ele do lugar.

## 17/12/2026 — CSS do site separado e organizado (pedido meu)

### Onde mudou
- **Saiu:** `css/site.css` (um arquivo só, com 879 linhas)
- **Entrou:** a pasta `css/site/`, com um arquivo para cada parte da página de apresentação
- `index.html` (os links do CSS, no `<head>`)
- `docs/especificacao-app-annie.md` e `docs/site-e-app-separados-plano.md` (o nome novo dos arquivos)

### O problema
- O `css/site.css` tinha **tudo junto**: topo, destaque, carrossel, seções e rodapé.
- Pior: as regras de **tablet e celular** e as **animações** ficavam todas **no fim do arquivo**, longe da parte a que pertenciam. Para mexer no topo, por exemplo, era preciso olhar em quatro lugares diferentes.

### O que mudou
Agora cada parte tem o seu arquivo, e **cada arquivo traz junto** as regras de tablet e celular e as animações daquela parte:

| Arquivo | O que tem |
|---|---|
| `css/site/geral.css` | a largura das margens da página (`--lateral`) e as animações usadas em várias partes (pulo, subir, flutuar, respirar) |
| `css/site/topo.css` | logo (e a animação dela caindo), links, botão do 192, "Abrir o app", os três pontinhos e as versões de tablet e celular do topo |
| `css/site/destaque.css` | o começo da página, o QR Code, o carrossel de celulares e as animações deles |
| `css/site/secoes.css` | O Souin, Como funciona, A Annie, Resumo e Mapa, com as versões de tablet e as animações ao rolar |
| `css/site/rodape.css` | o rodapé |

No `index.html`, o link único virou cinco:

```html
<link rel="stylesheet" href="css/site/geral.css" />
<link rel="stylesheet" href="css/site/topo.css" />
<link rel="stylesheet" href="css/site/destaque.css" />
<link rel="stylesheet" href="css/site/secoes.css" />
<link rel="stylesheet" href="css/site/rodape.css" />
```
- **A ordem importa.** Quando duas regras mexem na mesma coisa, ganha a que vem **depois**. Por isso o `geral` vem primeiro (é a base) e os outros vêm na ordem em que aparecem na página.
- O `css/base.css` continua separado, porque é **dividido com o app** (cores, fonte, botões).

### Como fiz sem quebrar nada
- Para não errar copiando à mão, usei um programinha que **cortou o arquivo antigo** nas linhas certas e montou os arquivos novos. Antes de cortar, ele conferia se cada corte começava no comentário certo.
- Contei as regras: antes eram 154 aberturas de chave `{` e depois 157. As 3 a mais são as regras de tablet e celular que antes estavam juntas e agora estão divididas entre o topo, o destaque e as seções.
- **Antes de mudar**, "fotografei" o estilo final de **cada elemento** da página (669 elementos) em **10 larguras** (de 1400px até 360px), com e sem animação. **Depois de mudar**, fotografei de novo e comparei.

### Um susto no caminho
- A primeira comparação disse que **todos** os elementos estavam diferentes. Mas não era verdade: o navegador só tinha listado as variáveis (`--verde`, `--lateral`...) **em outra ordem**. Comparando sem ligar para a ordem, sobraram uns 20 elementos com diferença de **centésimos de pixel**.
- Para saber se isso era de verdade, fotografei **a versão antiga duas vezes**: ela também dava diferença com ela mesma. Ou seja, é só a **fonte da internet** carregando num momento um pouco diferente.
- No fim: **nenhuma diferença maior que meio pixel** entre a versão antiga e a nova, em nenhuma largura, e as animações ficaram iguais.

### O que aprendi
- Separar o CSS **por parte da página** (e não por tipo de regra) facilita achar as coisas: tudo do topo fica no arquivo do topo.
- Ao reorganizar código, o objetivo é **não mudar nada na tela**. Comparar antes e depois prova isso.

## 17/12/2026 — CSS do app separado e organizado (pedido meu)

### Onde mudou
- **Saiu:** `css/app.css` (um arquivo só, com 2.193 linhas)
- **Entrou:** a pasta `css/app/`, com um arquivo para cada tela do app
- `app.html` (os links do CSS, no `<head>`)
- `docs/especificacao-app-annie.md` (a lista de arquivos)

### O problema
- O `css/app.css` tinha **todas as telas juntas**, num arquivo de mais de 2 mil linhas.
- E tudo o que eu acrescentei hoje (toque nos botões, resultado aparecendo, menu animado, ficha animada, números úteis, ficha que abre e fecha, telas estreitas) tinha ido para **o fim do arquivo**, longe da tela de cada um. Para mexer na ficha, por exemplo, era preciso olhar em **três lugares** diferentes.

### O que mudou
Cada tela tem o seu arquivo. Dentro dele vem primeiro o que já existia e, logo depois, o que entrou hoje para aquela tela:

| Arquivo | O que tem |
|---|---|
| `css/app/geral.css` | a página (largura de celular no computador), a troca de telas, o avatar da Annie, a animação de entrada (splash) e o recadinho que aparece e some |
| `css/app/nome.css` | a tela do nome |
| `css/app/inicio.css` | a tela de início, a pílula do 192 e os números úteis |
| `css/app/ficha.css` | a ficha, a ficha animada e a ficha que abre e fecha |
| `css/app/conversa.css` | a conversa com a Annie e o topo grudado em cima |
| `css/app/resultado.css` | o fim da conversa e a tela de emergência, com as animações do resultado |
| `css/app/mapa.css` | o mapa e os filtros |
| `css/app/resumo.css` | o resumo para levar à unidade |
| `css/app/menu.css` | o menu de baixo e as animações dele |
| `css/app/historico.css` | o histórico de atendimentos |
| `css/app/toque.css` | o toque nos botões (vale para **todas** as telas) |

No `app.html`, o link único virou onze, nesta ordem: geral, nome, inicio, ficha, conversa, resultado, mapa, resumo, menu, historico, toque.
- **A ordem importa:** quando duas regras mexem na mesma coisa, ganha a que vem **depois**.
- O **toque** vem **por último de propósito**: ele muda o jeito de várias telas ao mesmo tempo (o botão afundando) e precisa vir depois delas, como era no arquivo antigo.
- O `css/base.css` continua separado (é dividido com o site e com a página do PDF).

### Como fiz sem quebrar nada
- Igual ao site: um programinha **cortou o arquivo antigo** nos comentários de cada parte, conferindo antes se cada corte estava no lugar certo.
- Conferi que **nenhuma linha de regra** se perdeu nem se repetiu: as 407 chaves `{` continuam 407.
- **Antes de mudar**, "fotografei" o estilo final de cada elemento do app em **10 situações** (as telas do nome, início, conversa, mapa, ficha, histórico, emergência e resumo, mais a ficha com Queixas aberta e o fim da conversa), em **4 larguras** (400, 340, 300 e 278px), com e sem animação: 80 fotos. Para o sorteio das unidades não atrapalhar, deixei o sorteio fixo durante o teste.
- **Depois de mudar**, fotografei de novo e comparei: **nenhuma diferença no CSS**.
  - A única coisa que mudou foi o **desenho do QR Code** no resumo. Não é CSS: o QR guarda a data e a hora do resumo, e entre uma foto e a outra passaram alguns minutos.

### O que aprendi
- Quando um arquivo cresce com "remendos" no fim, vale reorganizar juntando cada remendo com a sua tela.
- Um estilo que vale para tudo (como o toque) fica num arquivo próprio, e a **posição** dele na lista decide quem ganha.

## 17/12/2026 — Vercel ligada ao GitHub (pedido meu)

### Onde mudou
- No painel da Vercel: o projeto **souin** agora está **conectado ao repositório** `Annaksh/souin` do GitHub.
- `.vercelignore` (agora faz parte do repositório)

### O que mudou
- **Antes:** o site só era atualizado quando alguém rodava o comando de publicar (`vercel deploy --prod`) no meu computador.
- **Agora:** **todo `git push`** para a branch `main` faz a Vercel **publicar o site sozinha**, direto do GitHub.

### Um cuidado antes de conectar
- Quem escondia o **DIARIO.md** e a pasta **docs** do site era o arquivo `.vercelignore` (a lista do que **não** vai para o site no ar). Só que ele ficava **só no meu computador**: não ia para o GitHub.
- Com a Vercel publicando **direto do GitHub**, ela não ia enxergar essa lista, e **o meu diário ia ficar público** em souin.vercel.app/DIARIO.md.
- Por isso, **antes de conectar**, coloquei o `.vercelignore` no repositório. Ele só tem a lista de nomes (nada pessoal), com um comentário explicando para que serve.

### Testes
- Depois de conectar, enviei esta entrada do diário com `git push` e conferi que a Vercel publicou sozinha, e que o diário continua **escondido** no site (erro 404).

### O que aprendi
- Ligar a Vercel ao GitHub muda **de onde** ela pega os arquivos: do GitHub, e não mais do meu computador. Então tudo o que o site precisa (inclusive a lista do que esconder) tem que estar no GitHub.

## 17/12/2026 — Testei tudo no meu celular (feito por mim)

### O que eu testei
- Com o site no ar (souin.vercel.app), testei **sozinha, no meu celular de verdade**:
  - a **voz** da Annie (🔊 Ouvir e Ler tudo);
  - o **microfone** (🎤), respondendo falando;
  - as **animações** e o visual novo (botões afundando, ficha abrindo e fechando, menu, resultado chegando);
  - o **QR Code** do resumo, lido por **outro celular**, que abriu o PDF.
- **Tudo funcionando.**

### O que aprendi
- Alguns testes só dão para fazer de verdade com o site na internet e num celular: voz, microfone e o QR Code lido por outro aparelho. No computador, eles eram feitos "de mentira".

## 17/12/2026 — PDF com todo o código, para estudar

### Onde
- Fora do projeto: `Área de Trabalho/Hackathon Saúde/Codigo-do-Souin.pdf` (não vai para o GitHub nem para o site).

### O que é
- Um PDF de **153 páginas** com **todo o código** do Souin (37 arquivos, 7.991 linhas), organizado para estudar:
  - **Capa**, **sumário** com o número da página de cada arquivo e um **mapa do projeto** (pastas, qual página carrega qual CSS/JS e o caminho de uma conversa, arquivo por arquivo).
  - 9 partes: HTML → CSS geral → CSS do site → CSS do app → CSS do QR → JavaScript do app (na ordem em que carrega) → JavaScript das outras páginas → arquivos antigos que não são mais usados → configuração.
  - Cada arquivo tem uma caixinha explicando **para que ele serve**, e o código vem colorido e com o **número da linha** (igual ao VS Code).
  - No fim, um apêndice explica as duas **bibliotecas de fora** (QR Code e jsPDF). O código delas não foi impresso: não fomos nós que escrevemos, e uma delas é "espremida" (minificada), nem dá para ler.

### O que aprendi
- Estudar na **ordem em que o navegador carrega** os arquivos ajuda a entender quem depende de quem: o `conversa.js` vem por último porque usa as funções dos outros.

## 20/12/2026 — Ficha gerada e ficha em branco: ou edito, ou faço uma nova

### Onde
- `js/ficha.js`, `js/resumo.js`, `js/historico.js`, `js/conversa.js`, `js/ligacoes.js`
- `app.html` (aviso "Você está editando", link "Fazer uma nova ficha")
- `css/app/ficha.css`, `css/app/resumo.css` (visual desses dois)

### O que eu fiz por conta própria
- Escrevi **comentários de estudo** no `app.html` (a barra verde do navegador do celular e o desenho da Annie: o que não muda, e as feições que reaproveitam a base).
- O arquivo também foi **reformatado** (linhas quebradas e alinhadas). Só muda a aparência do código, não o app.

### O que eu pedi e o que mudou
1. **"Ver no mapa" volta para a ficha gerada.** Antes a seta do mapa ia sempre para o Início. Agora ela lembra de onde eu vim (o mesmo vale para a tela de emergência).
2. **Depois de gerar, a ficha fica em branco sozinha.** Vale para a Annie e para a opção Ficha. Antes só zerava se eu atualizasse a página.
3. **"Editar minha ficha" fica dentro da ficha gerada** e traz de volta o que eu tinha marcado. Aparece o aviso "Você está editando uma ficha já gerada". Salvar **atualiza a mesma** ficha no histórico, sem criar outra.
4. **"Fazer uma nova ficha"** abre tudo em branco, e a ficha antiga continua no histórico.

### JavaScript explicado

**A ideia:** antes, a ficha (formulário) e o resumo dividiam os mesmos campos. Se eu limpasse um, estragava o outro. Agora é como num posto: o **papel em branco** fica no balcão, e a **ficha preenchida** vai para a pasta da pessoa. Na hora de gerar, o app tira uma "foto" das respostas, guarda, e limpa o papel.

**1. Tirar a foto** (`js/ficha.js`)
```js
function lerRespostas() {
  return Array.from(new FormData(ficha));
}
```
- `function lerRespostas()`: cria uma receita com esse nome. Ela só roda quando alguém chama.
- `new FormData(ficha)`: o navegador passa pelo formulário inteiro e recolhe tudo o que está **preenchido ou marcado**.
- `Array.from(...)`: transforma isso numa **lista** comum, que dá para guardar.
- `return`: devolve a lista para quem chamou.
- A foto fica assim: `[["nome", "Rosa"], ["idade", "72"], ["remedio-nome", "Losartana"]]`. Cada par é `[nome do campo, valor]`: a posição `[0]` é o nome, e a `[1]` é o valor (no JavaScript se conta a partir do zero).

**2. Colocar a foto de volta** (`js/ficha.js`)
```js
function colocarRespostas(respostas) {
  limparFicha();
  var quantosRemedios = respostas.filter(function (r) { return r[0] === "remedio-nome"; }).length;
  for (var i = 1; i < quantosRemedios; i++) adicionarRemedio();

  var usados = {};
  respostas.forEach(function (resposta) {
    var campos = Array.from(ficha.elements).filter(function (campo) { return campo.name === resposta[0]; });
    if (campos.length === 0) return;
    if (campos[0].type === "checkbox" || campos[0].type === "radio") {
      campos.forEach(function (campo) {
        if (campo.value === resposta[1]) campo.checked = true;
      });
    } else {
      var posicao = usados[resposta[0]] || 0;
      if (campos[posicao]) campos[posicao].value = resposta[1];
      usados[resposta[0]] = posicao + 1;
    }
  });
  contarPartes();
}
```
- `limparFicha();`: começa com o papel limpo, para não misturar com outra pessoa.
- `respostas.filter(...)`: `filter` é uma **peneira**: só passam os pares que são nome de remédio. `.length` conta quantos passaram.
- `for (var i = 1; ...)`: repete. Começa em **1** porque a ficha já vem com uma linha de remédio. Com 2 remédios, cria só mais uma.
- `var usados = {};`: um caderninho vazio, para anotar quantos campos de cada nome já usei.
- `respostas.forEach(...)`: "para cada resposta da foto, faça isto".
- `ficha.elements`: todos os campos da ficha. A peneira deixa só os que têm o nome da resposta.
- `if (campos.length === 0) return;`: não achou nenhum campo? Pula para a próxima resposta.
- `checkbox` e `radio` são os campos de **marcar**: procura a opção com aquele valor e põe `checked = true` (marcado).
- `else`: os campos de **escrever**. `usados[...] || 0` quer dizer "o número anotado ou, se não tiver nada, zero". Assim o 1º remédio vai na 1ª linha, e o 2º na 2ª.
- `contarPartes();`: atualiza o "4 de 10 partes".

**3. Gerar a ficha** (`js/resumo.js`)
```js
function gerarFicha() {
  var lido = lerTudo();
  var dados = { data: lido.data, lugar: lido.lugar, itens: lido.itens, anamnese: lido.anamnese };
  if (lido.fichaVazia) {
    aberta = { id: null, dados: dados, respostas: null, antigo: false };
  } else {
    var nome = nomeDoPaciente();
    var respostas = lerRespostas().map(function (r) {
      return r[0] === "nome" ? ["nome", nome] : r;
    });
    var id = idAtendimento || novoIdAtendimento();
    salvarNoHistorico(id, dados, respostas);
    aberta = { id: id, dados: dados, respostas: respostas, antigo: false };
  }
  limparFicha();
}
```
- `lerTudo()`: lê o formulário e escolhe o melhor lugar.
- `dados`: o resumo **pronto** (o que vai para a tela e para o PDF). As chaves `{ }` criam uma caixa com etiquetas.
- `aberta`: a ficha gerada que está **na tela**. É a pasta em cima da mesa.
- Ficha vazia: mostra o resumo, mas não guarda no histórico (`null` quer dizer "nada").
- `.map(...)`: passa pela lista e devolve outra, podendo trocar itens. Aqui só troca o nome, porque ele pode ter vindo da entrada do app.
- `condição ? A : B`: um "se" curtinho. Se for verdade, A; se não, B.
- `idAtendimento || novoIdAtendimento()`: **aqui está o "ou edito, ou faço nova"**. Se estou editando, já existe um número, e a mesma ficha é atualizada. Se não existe, cria um número novo.
- `limparFicha();` no fim: o papel volta a ficar em branco. Tem que ser **por último**: se limpasse antes, a foto sairia vazia.

**4. Editar** (`js/resumo.js`, as partes principais)
```js
function editarAberta() {
  colocarRespostas(aberta.respostas);
  idAtendimento = aberta.id;
  if (!escrito("nome")) ficha.dataset.paraOutra = "1";
  // ...aqui ela procura no mapa a mesma unidade de antes...
  ficha.querySelector(".ficha__editando").hidden = false;
}
```
- `colocarRespostas(aberta.respostas)`: põe a foto de volta no papel.
- `idAtendimento = aberta.id`: anota **qual** ficha estou editando. Vem depois, porque `limparFicha()` (que roda dentro da linha de cima) apaga esse número.
- `if (!escrito("nome"))`: o `!` quer dizer "não". Se a ficha não tinha nome, avisa para não entrar o nome de quem está usando o app agora.
- A parte do meio mantém a **mesma unidade**. Sem ela, editar poderia sortear outra UBS.
- `.hidden = false`: mostra o aviso que estava escondido.

**5. A seta do mapa** (`js/ligacoes.js`)
```js
var origem = link.closest("#resumo, #emergencia");
var voltar = document.querySelector("#mapa .voltar-redondo");
voltar.href = "#" + (origem ? origem.id : "inicio");
```
- `link`: o link em que eu toquei para abrir o mapa.
- `closest(...)`: sobe pelas "caixas" em volta do link até achar a tela do resumo ou a da emergência. É como perguntar "em que cômodo da casa este interruptor está?".
- `document.querySelector(...)`: acha a seta de voltar do mapa.
- A última linha troca o destino da seta: a tela de origem ou, se não veio de nenhuma das duas, o Início.

**O caminho completo:** preencho → Salvar → `gerarFicha()` tira a foto, guarda e limpa → aparece a ficha gerada → **Editar** (a foto volta, com o mesmo número) **ou** **Fazer uma nova** (em branco, número novo).

### Erros no caminho
- Na edição do `app.html`, a etiqueta do **viewport** perdeu o começo (`<meta`). Sem ela, o celular mostra o site em tamanho de computador, e o resto da linha aparece como texto solto no topo. Foi consertada **antes** de ir para o ar.

### Testes
- 31 verificações no navegador, sem nenhuma falha: ficha e Annie, editar, fazer nova, mapa, emergência, histórico e recarregar a página.

### Bom saber
- Fichas do histórico geradas **antes de hoje** abrem normalmente, mas **sem** o botão "Editar": naquela época o app não guardava a foto das respostas.
- Ao editar, a ficha passa a mostrar a **data da edição**.

### O que aprendi
- Dois lugares usando os mesmos campos se atrapalham. Guardar uma **cópia** separa as coisas.
- A **ordem das linhas importa**: primeiro tirar a foto, depois limpar.
- Depois de mexer no HTML, vale olhar se toda etiqueta começa com `<` e termina com `>`.

## 20/12/2026 — Botão "Instalar o Souin" (o site vira aplicativo)

### Onde
- Novos: `manifest.webmanifest`, `sw.js`, `js/instalar.js` e os ícones `img/icone-180.png`, `icone-192.png`, `icone-512.png`, `icone-maskable-512.png`
- Mudaram: `index.html` (botão e passo a passo), `app.html` (ligações no `<head>`), `css/site/destaque.css`

### O que mudou
- Na página tem o botão **Instalar o Souin**, ao lado do "Abrir o app".
  - **Android e computador (Chrome ou Edge):** abre a janelinha do navegador e instala com um toque.
  - **iPhone:** a Apple não deixa instalar com um toque. O botão mostra o passo a passo (Compartilhar → Adicionar à Tela de Início).
- Instalado, o Souin tem **ícone próprio**, abre direto no app e **sem a barra do navegador**.
- O app também abre **sem internet** (com a letra padrão do aparelho, porque a DM Sans vem da internet).
- **Decidido por mim:** não vou colocar na HostGator. O site fica só na Vercel.

### As três peças
- **`manifest.webmanifest`** é o **RG do app**: nome, ícones, cores e qual página abrir (`start_url`). `"display": "standalone"` quer dizer "abra sozinho, sem a barra do navegador".
- **`sw.js`** (service worker) é um **ajudante** que fica entre o app e a internet e guarda cópias dos arquivos.
- **`js/instalar.js`** liga o ajudante e cuida do botão.

### JavaScript explicado

**1. Ligar o ajudante** (`js/instalar.js`)
```js
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").catch(function () {});
}
```
- `navigator`: o navegador. `"serviceWorker" in navigator` pergunta: "você sabe trabalhar com ajudantes?".
- `&&`: "e também". As duas coisas precisam ser verdade.
- `location.protocol !== "file:"`: `!==` é "diferente de". Se abri o arquivo direto do computador, não tenta, porque só funciona em site.
- `.register("sw.js")`: contrata o ajudante que está nesse arquivo.
- `.catch(...)`: se der errado, não faz nada, e o app segue normal.

**2. Guardar o convite** (`js/instalar.js`)
```js
var convite = null;
window.addEventListener("beforeinstallprompt", function (evento) {
  evento.preventDefault();
  convite = evento;
});
```
- `convite = null`: começa sem nada.
- `addEventListener`: "quando acontecer isto, faça aquilo".
- `"beforeinstallprompt"`: o aviso do navegador de que **este site pode ser instalado**.
- `evento.preventDefault()`: "não mostre o seu convite agora".
- `convite = evento`: guarda o convite **no bolso**, para usar quando a pessoa tocar no botão.

**3. O toque no botão** (`js/instalar.js`)
```js
botaoInstalar.addEventListener("click", function () {
  if (convite) {
    convite.prompt();
    convite = null;
    passosInstalar.hidden = true;
  } else {
    mostrarPassos();
  }
});
```
- `if (convite)`: "tenho convite no bolso?".
- `convite.prompt()`: entrega o convite, e abre a janelinha do navegador.
- `convite = null`: cada convite **só vale uma vez**, como um ingresso.
- `else`: sem convite (iPhone, por exemplo), mostra o passo a passo.

**4. Descobrir o aparelho** (`js/instalar.js`)
```js
function qualAparelho() {
  var nome = navigator.userAgent;
  var iPad = /Macintosh/.test(nome) && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(nome) || iPad) return "iphone";
  if (/Android/.test(nome)) return "android";
  return "computador";
}
```
- `navigator.userAgent`: um texto em que o navegador se apresenta.
- `/Android/.test(nome)`: procura essa palavra no texto e responde sim ou não. O `|` quer dizer "ou".
- O iPad diz que é um Mac. Mas Mac não tem tela de toque, então "Mac com toque" é iPad.
- `return` devolve a resposta e **sai** da função. Se não for nenhum dos dois, sobra "computador".

**5. Internet primeiro, cópia depois** (`sw.js`, parte principal)
```js
evento.respondWith(
  fetch(pedido)
    .then(function (resposta) {
      if (resposta.status === 200) {
        var copia = resposta.clone();
        evento.waitUntil(
          caches.open(GAVETA).then(function (gaveta) { return gaveta.put(pedido, copia); })
        );
      }
      return resposta;
    })
    .catch(function () {
      return caches.match(pedido).then(function (guardada) {
        return guardada || Response.error();
      });
    })
);
```
- `evento.respondWith(...)`: "deixa que eu respondo este pedido".
- `fetch(pedido)`: busca o arquivo na internet.
- `.then(...)`: "quando chegar, faça isto". A internet demora, então o código combina o que fazer **depois**.
- `status === 200`: 200 quer dizer "deu certo" (404 é "não achei").
- `resposta.clone()`: faz uma cópia. A resposta só pode ser lida uma vez: uma vai para a tela, e a outra para a gaveta.
- `evento.waitUntil(...)`: pede ao navegador para esperar a cópia ser guardada.
- `caches.open(GAVETA)` e `gaveta.put(...)`: abre a gaveta e guarda.
- `.catch(...)`: caiu aqui? A internet falhou. `caches.match(pedido)` procura a cópia na gaveta.
- **Comparação:** é como ligar para a padaria para saber o preço de hoje. Se ninguém atende, uso o preço que anotei da última vez.

### Cuidado importante
- Um app instalado pode ficar **preso numa versão velha**, se o ajudante olhar a gaveta primeiro. Por isso aqui é sempre **internet primeiro**: mudou no site, mudou no app.
- Se eu criar um arquivo novo para o app, coloco o nome dele na lista `ARQUIVOS` do `sw.js`. Se algum nome da lista estiver errado, o ajudante **não liga**.

### Erros no caminho
- Os ícones que já estavam prontos tinham **barras de rolagem** no desenho (a foto foi tirada numa janela pequena demais). Foram refeitos. Lição: abrir a imagem e olhar antes de usar.

### Testes
- O navegador reconhece o Souin como **instalável**; botão com e sem convite; passo a passo certo no iPhone, no Android e no computador; versão nova aparece; com o servidor **desligado**, o app abre e gera a ficha. Tudo passou, e os testes da ficha também.
- O iPhone e o Android foram **simulados** no computador. Falta instalar num celular de verdade.

### O que aprendi
- Site instalável se chama **PWA**. Não precisa de loja de aplicativos: é o mesmo site, com um RG e um ajudante.

## 20/12/2026 — A página do site desliza leve no celular

### Onde
- Novo: `css/site/celular.css`
- Novas fotos: `img/tela-nome.jpg`, `tela-inicio.jpg`, `tela-conversa.jpg`, `tela-mapa.jpg`
- Mudaram: `index.html`, `js/site.js`, `css/site/destaque.css`

### O problema (percebido por mim, no meu celular)
- Na página do site, não dava para deslizar a tela de uma vez só: ela travava.

### Por que travava
- O topo **encolhia** enquanto eu rolava. Mudar a altura dele obriga o navegador a recalcular a posição da página toda.
- O carrossel tem **4 telas do app de verdade** funcionando ao mesmo tempo, com as animações delas.
- A mancha verde, o celular flutuando e o mapa se mexiam **sem parar**, mesmo fora da tela.

### O que mudou (só no celular e no tablet; no computador continua tudo igual)
- O topo fica do mesmo tamanho, com cor lisa.
- As animações que não paravam foram desligadas, e as seções já aparecem prontas.
- O carrossel mostra **fotos** das telas, em vez de abrir o app 4 vezes. Ele só passa quando está aparecendo (isto vale para o computador também).

### JavaScript explicado (`js/site.js`)

**1. O carrossel descansa fora da tela**
```js
var aparecendo = true;
new IntersectionObserver(function (mudancas) {
  aparecendo = mudancas[mudancas.length - 1].isIntersecting;
}).observe(carrossel);
```
- `IntersectionObserver`: um **vigia** que avisa quando algo entra ou sai da tela.
- `mudancas`: a lista de avisos. `[mudancas.length - 1]` pega o **último** (a contagem começa no zero, por isso o `- 1`).
- `isIntersecting`: verdadeiro se está aparecendo, falso se não está.
- `.observe(carrossel)`: diz ao vigia o que vigiar.
- Em `passarTela()`, o `if (parado || !aparecendo) return;` quer dizer: "se está parado **ou não** está aparecendo, não faça nada". É como apagar a luz ao sair do quarto.

**2. App de verdade no computador, foto no celular**
```js
var telaPequena = matchMedia("(max-width: 1000px), (hover: none)");
function carregarTelas() {
  if (telaPequena.matches) return;
  carrossel.querySelectorAll("iframe[data-src]").forEach(function (janela) {
    janela.src = janela.dataset.src;
    janela.removeAttribute("data-src");
  });
}
carregarTelas();
telaPequena.addEventListener("change", carregarTelas);
```
- `matchMedia(...)`: faz a mesma pergunta do `@media` do CSS. `hover: none` quer dizer "aparelho sem mouse".
- `if (telaPequena.matches) return;`: é celular? Sai daqui e não carrega nada.
- `iframe`: uma página dentro da outra. No HTML, o endereço agora está em `data-src`, que é só uma **anotação**: o navegador não abre nada.
- `janela.src = janela.dataset.src`: copia a anotação para o `src`, que é o endereço de verdade. Só **aí** a tela carrega.
- `removeAttribute`: apaga a anotação, para não carregar duas vezes.
- `carregarTelas();`: roda uma vez ao abrir. A última linha roda de novo se a janela mudar de tamanho.
- **Comparação:** é como o cardápio com fotos. No celular, mostro a foto do prato; no computador, trago o prato.

### Testes
- Simulando um celular lento, com 12 deslizadas: de **964** recálculos de posição para **111**, e cada deslizada passou a ir bem mais longe.
- No computador, as animações continuam. Os testes da ficha passaram.

### Erros no caminho
- Primeiro só desliguei as animações das 4 telinhas. No meu computador ficou ótimo, mas **no site no ar** ainda pesava, porque elas continuavam carregando durante a rolagem. Por isso troquei por fotos.
- O meu primeiro teste dizia que nada rolava, nem as telas que funcionam. O errado era o **teste**. Por isso é bom medir também algo que eu sei que funciona, para comparar.

### O que aprendi
- Testar também no site **no ar**: a internet muda o resultado.
- Se eu mudar o visual do app, preciso tirar de novo as 4 fotos `img/tela-*.jpg`.
- Animação bonita no computador pode pesar no celular. Mudar **tamanho** durante a rolagem é o que mais pesa.

## 20/12/2026 — O código do Souin ficou público

### Onde
- No GitHub: github.com/Annaksh/souin

### O que mudou
- Agora qualquer pessoa pode ver o código (só eu posso mudar).
- Antes de abrir, foi conferido se havia senhas ou dados reais de saúde: não havia.
- Os commits passaram a usar o **e-mail anônimo do GitHub**, no lugar do meu pessoal.
- **Decidido por mim:** abrir como está e, mais para frente, ver se vale criar um repositório novo.

### O que aprendi
- O git guarda **todas** as versões: apagar uma linha hoje não apaga das versões antigas.
- O e-mail de quem programa fica gravado em cada commit. Dá para usar o anônimo do GitHub desde o começo.
- Conferir tudo **antes** de abrir, porque depois alguém já pode ter copiado.

## 20/12/2026 — Aviso claro: dados inventados e "não substitui um profissional de saúde"

### Onde
- `app.html`, `index.html`, `pdf.html`, `README.md`, `js/conversa.js`, `js/pdf-resumo.js`, `css/app/geral.css` e as fotos `img/tela-*.jpg`

### Por quê
- É uma regra do hackathon, e eu pedi para conferir se estava clara. **Não estava:** o aviso aparecia no site, mas em nenhuma tela do app, que é onde a pessoa fala dos sintomas.

### O que mudou
- **Entrada do app e ficha:** "Versão de demonstração: use só dados inventados. Nada de nome, CPF ou informação de saúde real."
- **Entrada, início, resumo, PDF e fim da conversa:** "não substitui um profissional de saúde".
- **Site e README:** pedem para usar só dados inventados ao testar.

### JavaScript explicado (`js/conversa.js`)
```js
var AVISO_SAUDE = "Esta é uma orientação e não substitui um profissional de saúde.";
balao.append(criar("p", "balao__nota", AVISO_SAUDE));
```
- `var AVISO_SAUDE = "..."`: guarda a frase numa caixa com nome. Ela é usada em **dois** lugares (fim da conversa sobre o corpo e fim da conversa sobre a mente). Se eu quiser mudar o texto, mudo uma vez só.
- `criar("p", "balao__nota", AVISO_SAUDE)`: uma função nossa que monta um parágrafo (`p`), com a classe `balao__nota` (letra menor) e o texto da caixa.
- `balao.append(...)`: cola esse parágrafo no fim do balão da Annie.

### Testes
- O aviso aparece nas 4 telas e em todos os finais da conversa. Os testes da ficha passaram.

### O que aprendi
- Um aviso importante tem que estar **onde a pessoa usa**, e não só na página de apresentação.

## 20/12/2026 — README corrigido

### Onde
- `README.md` (a página que aparece quando alguém abre o projeto no GitHub)

### O que mudou
- Saíram coisas que **não existem mais** no app: o "exercício de respiração", o "o que levar" e o cuidado especial para gestantes.
- Saiu o "sem bibliotecas": o app usa duas prontas, uma para o PDF e outra para o QR Code.
- Entraram a Annie, o PDF com QR Code, a voz, o app instalável e o link do site.
- Ajustei a parte dos dados: as fichas geradas ficam no histórico, só no celular da pessoa.
- 21/12: README corrigido: o histórico fica no aparelho (celular ou computador), e por voz a Annie entende só "sim" e "não".

### O que aprendi
- O README envelhece: quando o app muda, ele precisa mudar junto. Quem avalia lê o README primeiro.

## 20/12/2026 — O carrossel não passa mais por cima do topo (z-index)

### Onde
- `css/site/destaque.css`, no `.carrossel`

### O que mudou
- Perguntei onde ficava o `z-index` do site e, olhando a lista, apareceu um erro: ao rolar, o carrossel passava **por cima do topo**. O topo tem `z-index: 10`, e as bolinhas do carrossel têm `20`.
- Entrou a linha `isolation: isolate;` no `.carrossel`.

### O que aprendi
- `z-index` é a **ordem das camadas**, como folhas empilhadas: o número maior fica na frente.
- `isolation: isolate` cria uma **pasta separada**: os números de dentro do carrossel só competem entre si, e não com o resto da página.
- No celular, o erro piorou quando desliguei as animações: uma animação com `transform` também cria essa "pasta separada", e sem ela os números escaparam.

## 21/12/2026 — z-index das bolinhas do carrossel (feito por mim)

### Onde
- `css/site/destaque.css`, no `.carrossel__pontos`

### O que mudou
- **Feito por mim:** troquei o `z-index` das bolinhas do carrossel (Seu nome, Início, Conversa, Mapa) de `20` para `0`.
- Ao salvar, o VS Code também **arrumou os espaços** do arquivo (quebrou linhas compridas e separou as regras curtas). Isso só muda a aparência do código, não o site.

### Testes
- Antes, foi conferido o `z-index` de tudo, no site e no app, rolando cada tela do começo ao fim: tudo na ordem certa.
- Com a minha mudança, as bolinhas continuam na frente e o toque funciona no computador, no tablet e no celular.

### O que aprendi
- Com o `isolation: isolate` no carrossel, as bolinhas não precisam mais de um número alto: elas vêm **depois** no HTML e não ficam embaixo de nada.
- Num empate de `z-index`, quem vem **depois** no HTML fica na frente.

## 21/12/2026 — Revisão final antes da entrega

### O que foi conferido
- **GitHub:** público, abre sem login.
- **Vercel:** publicou a última versão. O diário e os planos continuam escondidos (404).
- **Site no ar, de ponta a ponta:** os 5 caminhos da conversa (todos com o aviso), resumo, PDF, QR abrindo o PDF em outro aparelho, histórico, mapa, emergência e ficha. Nenhum erro de JavaScript e nenhum arquivo faltando.
- **Segurança:** tudo o que vem do link do QR ou do que a pessoa digita entra como **texto** (`textContent`), nunca como código.
- **z-index:** todas as camadas na ordem certa.

### O que mudou (`js/pdf-pagina.js`, a página que o QR abre)
- Um link estragado de um jeito específico deixava a página presa em "Abrindo o resumo…". Agora aparece a mensagem de erro.
- Abrindo um segundo QR na **mesma aba**, a página mostrava o primeiro. Agora ela recarrega e mostra o novo.

### JavaScript explicado
```js
try {
  var dados = await desempacotar(pacote);
  mostrarResumo(dados);
} catch (erro) {
  mostrarErro();
}
```
- `try { ... } catch (erro) { ... }`: "tente fazer isto; se **qualquer** coisa der errado, faça aquilo". É como uma rede de proteção embaixo do trapézio.
- Antes, só o `desempacotar` ficava dentro da rede. Se o link abria, mas faltava uma parte (o lugar, por exemplo), o erro acontecia **fora** da rede, e a página travava.
- Agora o `mostrarResumo(dados)` também está dentro da rede.

```js
window.addEventListener("hashchange", function () {
  location.reload();
});
```
- `hashchange`: avisa quando muda só a parte depois do `#` do endereço. Nesse caso o navegador **não** recarrega a página sozinho.
- `location.reload()`: recarrega a página, que então lê o link novo.

### Fica para depois
- `js/app.js`, `js/desenhos.js` e `js/perguntas.js` são de versões antigas e nenhuma página usa mais. Não atrapalham, então ficaram para não mexer no dia da entrega.

## 21/12/2026 — Limpeza: arquivos que não precisavam estar no GitHub

### O que mudou
- **Apagados:** `js/app.js`, `js/desenhos.js` e `js/perguntas.js`, da primeira versão do app. Nenhuma página usava mais.
- **`.vscode/settings.json`** (a porta do Live Server) saiu do GitHub, mas **continua no meu computador**.
- **Novo `.gitignore`:** a lista do que o git **não** envia. Coloquei a pasta `.vscode/` nela, para a configuração do meu editor não voltar para o GitHub.
- O `.gitignore` também entrou no `.vercelignore`, para não ir para o site.
- **Decidido por mim:** o diário continua público no GitHub, porque mostra o meu processo.
- **Decidido por mim:** os 8 textos da pasta `docs` (os planos e desenhos de cada parte) saíram do GitHub, porque estavam escritos como instruções e desatualizados. Eles continuam no meu computador, e os prints dos esboços continuam no GitHub. Entraram no `.gitignore` para não voltarem.

### O que aprendi
- `.gitignore` = o que não vai para o **GitHub**. `.vercelignore` = o que não vai para o **site**. São listas diferentes.
- Apagar um arquivo hoje não apaga das versões antigas: se eu precisar dele, o git ainda guarda.

### Testes
- Os testes da ficha passaram, e o site no ar foi testado de novo de ponta a ponta.

## 21/12/2026 — Fim: o Souin está concluído

### O que foi concluído
- No dia 21/12/2026, o app foi **concluído**: o design, as telas, a conversa com a Annie, a ficha, o resumo em PDF com QR Code, o mapa, o histórico e o app instalável.
- O site está publicado e funcionando em **https://souin.vercel.app**, e o código é público em **https://github.com/Annaksh/souin**.

### A paleta de cores mudou ao longo do caminho
- **No começo**, as cores eram **mais fortes e vibrantes**. Passei pelo pastel, pelo verde-petróleo, pelo azul com lilás e pelo fundo quase preto com lilás e rosa, igual ao meu portfólio.
- **No fim**, troquei por uma paleta **calma**, de verdes e bege (a paleta Holst). Ela passa tranquilidade, combina com saúde e é confortável de ler:

| Cor | Código | Onde aparece |
|---|---|---|
| Verde-escuro | `#314c3b` | textos, topo e menu |
| Verde | `#4c6b55` | botões |
| Verde-médio | `#6d8c73` | destaques e o contorno de quem está com o foco do teclado |
| Verde-claro | `#92aa97` | o pontinho do logo |
| Sálvia | `#bdc9b8` | fundos suaves, como a tela do nome |
| Bege | `#e2ded2` | etiquetas e botões claros |
| Creme | `#f7f3ea` | o fundo do app e do site |

- Os lugares de atendimento têm **uma cor cada**, em tons sóbrios: verde (em casa), azul (UBS), laranja-escuro (UPA) e vermelho (emergência).
- As cores ficam todas no começo do `css/base.css`. Se eu quiser mudar uma cor, mudo só ali.

### Ideias do começo que ficaram de lado
- Algumas ideias do começo **não foram usadas**: foram trocadas ou deixadas de lado ao longo do processo de criar o sistema e o site.
  - **Exercício de respiração** no caminho da saúde mental. O caminho ficou com a UBS, o CAPS e o CVV (188).
  - **Juntar o tema com licitações (PNCP)**. Deixei de lado para focar só na superlotação.
  - **Publicar na HostGator**. O site ficou só na Vercel.

## 📌 Próximas ideias
- [ ] **Escolher o nome final do app**
  - Minhas ideias (feitas por mim):
    - **Souin**: "saúde em dia"
    - **Suade**: "sua saúde"
    - **Soude**: "só saúde"
  - Opções que **não gostei**: Pra Onde Vou?, Acolhe, Rumo Saúde, Bússola SUS, Certim, Cuidin, Saudê, Triá, Postin, Calminha, Colo, Chazinho, Sintô, Norte, Trilha, Lugar Certo, Aondi
  - Ainda sem resposta: Vya, Sana, Aura, Elo, Dona Cida, Nina, Zuzu, E Agora?, Vou ou Não Vou?, Preciso Ir?
- [x] Refazer o visual (virou o estilo do meu portfólio)
- [ ] **Hoje à noite (16/12): ajustar o HTML e o CSS** (decidi ajustar **todos** estes):
  - [x] Trocar a faixa vermelha do 192 por um **topo igual ao do portfólio**: logo à esquerda e botão em pílula "Emergência 192" à direita
  - [ ] Trocar o desenho do topo (ainda com cara infantil) por **cartões flutuando com ícones**, no estilo das janelinhas do portfólio
  - [ ] **No computador:** texto à esquerda e ilustração à direita, em vez de uma coluna estreita no meio
  - [x] **Telas de pergunta:** dar mais vida (um elemento visual) e deixar o "Voltar" fácil de achar
  - [x] **Rodapé:** acabar com o espaço vazio grande antes dele
  - [ ] Ver se tiro o 2º parágrafo do topo, que repete o passo 03
  - [x] Tirar os atalhos (Minha ficha, Mapa) e o "Onde ser atendido" do início e aumentar a conversa com a Annie — feito em 16/12
  - [x] Tirar também o "Perto de você" do início — feito em 16/12
- [x] Ligar os botões soltos (mapa filtrado, voz, microfone) — feito em 16/12
- [x] **Arrumar a conversa com a Annie** — feito em 17/12: conversa de verdade, que preenche a ficha e indica o lugar
  - [x] **URGENTE:** "Sim, tem alguma dessas" tem que levar para a **EMERGÊNCIA (192)**, e não para "Procure a UBS" — feito em 16/12
  - [x] Escolher a voz da Annie no Chrome — feito em 17/12 (Google português, 1,2, tom 0,85)
  - [x] ~~Ouvir se as perguntas da Annie ficaram com cara de pergunta~~ — **decidido por mim (17/12): a voz fica como está.** Já é um grande avanço para o meu primeiro hackathon, e a entonação depende da voz do navegador, não do meu front-end.
  - [x] Ouvir a voz da Annie no celular — testado por mim em 17/12, funcionando
  - [x] Testar o 🎤 e o 🔊 da conversa num celular de verdade — testado por mim em 17/12, funcionando
- [x] Testar o visual novo e as animações no meu celular — testado por mim em 17/12, funcionando
- [x] **Ficha: salvar de verdade** no celular (`localStorage`) e fazer o "Apagar ficha" funcionar — feito em 16/12
- [x] **Números úteis** na tela inicial, para tocar e ligar — feito em 17/12
  - 192 SAMU (urgência médica), 193 Bombeiros (acidentes e resgate), 188 CVV (apoio emocional, 24h), 136 Disque Saúde (dúvidas sobre o SUS)
- [ ] **Triagem por áudio, para idosos e pessoas que não sabem ler** (ideia minha)
  - Problema: formulário com muito texto afasta idosos e quem tem pouco estudo.
  - Solução: a pessoa **fala** e o app transforma a voz em texto (pode ser pelo WhatsApp), ou uma tela só com **ícones simples**.
- [x] **Resumo para levar à UBS/UPA, com QR Code** (ideia minha) — feito em 16/12: tela de resumo + PDF + QR Code
  - Problema: a pessoa responde tudo em casa, chega no posto e tem que repetir tudo para o enfermeiro.
  - Solução: no fim, o app gera um **QR Code** com um resumo organizado (no estilo **SOAP**, o jeito que os profissionais de saúde anotam: o que a pessoa sente, o que se observa, a avaliação e o plano). Na recepção, leem em segundos.
  - **Como eu quero que funcione (decidido por mim, 16/12):** a pessoa termina a conversa com a Annie → aparece na tela dela um **PDF** com QR Code → ela **imprime** ou **compartilha no WhatsApp**, se quiser.
  - O PDF mostra **só o lugar indicado para ela naquele momento** (ex.: "UBS Jardim das Flores"), e não a lista de todos os lugares. Junto vão o **motivo da consulta** e a **ficha**.
- [ ] **Tela de "login" com a minha ficha de saúde** (ideia minha)
  - A pessoa preenche uma vez as informações importantes: **tipo sanguíneo**, **alergia a remédio**, remédios que toma, doenças (diabetes, pressão alta...) e um contato de emergência.
  - Essas informações entram no **PDF** gerado junto com o **QR Code** (ideia de cima). Na UBS ou na UPA, o profissional já recebe tudo pronto.
  - Pontos para pensar antes de fazer:
    - Informação de saúde é **dado sensível** pela LGPD (a lei de proteção de dados). **Decidido por mim: todos os exemplos vão ser fictícios.**
    - **Decidido por mim: a ficha fica salva só no celular da pessoa** (com `localStorage`), sem login e sem senha. Escolhi o jeito mais fácil.
      - **Mudei em 16/12:** a ficha **não fica mais guardada**. Cada pessoa que entra encontra a ficha em branco (aparelhos compartilhados).
      - Correção do que eu achava: a HostGator **tem** PHP e banco de dados MySQL, então login de verdade até seria possível. Mas seria preciso aprender PHP e segurança de senha, e eu passaria a guardar dados de saúde de outras pessoas (responsabilidade grande pela LGPD). Não cabe até 21/12.
      - Vantagem para a apresentação: "seus dados de saúde **não ficam guardados em servidor nenhum**".
      - O **PDF** é gerado pelo próprio navegador, com uma biblioteca grátis. **Mudança (16/12, decidido por mim):** o **QR Code** agora leva um **link com os dados dentro**, e esse link **abre o PDF** no celular de quem lê. Os dados saem do celular só dentro do link, sem banco de dados.
    - Hoje a tela inicial diz "anônima" e "nada fica salvo". Quando a ficha existir, esses textos precisam mudar. Por exemplo: "sua ficha fica só no seu celular".
    - A ficha tem que ser **opcional**: quem não quiser preencher continua usando o app normalmente.
- [ ] **Movimento das unidades de verdade** (decidido por mim)
  - Hoje o "Tranquila agora", o "Movimento médio" e o "Cheia agora" do mapa são **fictícios**, só para mostrar a tela.
  - **Decidido por mim:** no futuro, esse dado viria do **sistema de senhas** das unidades, que já sabe quantas pessoas estão esperando. O app leria o número sozinho, sem ninguém da unidade precisar atualizar.
  - Cuidados que aprendi:
    - **UPA e pronto-socorro** quase sempre têm senha e classificação de risco (as pulseiras de cor), então funciona bem.
    - **UBS** trabalha muito com **consulta agendada**. Lá o dado útil seria outro, como "tem vaga para hoje?".
    - **Cada cidade usa um sistema diferente**, então a ligação teria que ser feita **cidade por cidade, em parceria com a prefeitura**.
  - Outras formas que existem (para comparar na apresentação): a própria unidade aperta um botão "tranquila/cheia", as pessoas contam quanto esperaram (como o Waze) e uma estimativa pelos horários de pico de antes.
  - Frase para a apresentação: *"No futuro, o movimento viria do sistema de senhas das unidades, em parceria com cada prefeitura."*
- [ ] **Ligar o resultado ao mapa da rede local** (ideia minha)
  - Problema: o app diz "procure atendimento", mas não diz **onde**.
  - Solução: cruzar a gravidade com as unidades próximas. Caso leve (verde): agendar na UBS do bairro. Caso médio (amarelo/laranja): mostrar a UPA mais perto com **menos espera**. Combina com o item "Unidades por perto" do dia 18/12.
- [x] **Histórico de atendimentos** (ideia minha) — feito em 16/12
- [x] Apagar **um** atendimento do histórico por vez — feito em 17/12 (lixeira do lado de cada um)
- [x] Revisar o roteiro das perguntas — feito em 17/12 (textos e regra das semanas)
- [ ] Pensar (e mostrar para alguém da saúde) as duas sugestões que deixei de fora na revisão:
  - mais sinais de alerta: convulsão, fraqueza ou dormência de um lado do corpo, inchaço na boca ou garganta
  - bebê com menos de 3 meses e febre ir para a UPA (hoje vai para a UBS)
- [ ] 17/12: testar todos os caminhos e ajustar a triagem
- [ ] 18/12: "Unidades por perto" com dados **fictícios** (horário e "movimento agora")
- [ ] **Separar a página de apresentação e o app** (ideia minha, desenho pronto em `docs/site-e-app-separados-design.md`):
  - [x] Tirar o pulo automático do celular para o app (a página aparece no celular também) — feito em 17/12
  - [x] Botão "Instalar o Souin" na página (e passo a passo para iPhone) — feito em 20/12
  - [x] Trocar a telinha "Resultado" do carrossel (não existe mais) pelo Mapa — feito em 17/12
  - [x] Virar app instalável (PWA: manifest e service worker) — feito em 20/12
  - [x] Instalar num celular de verdade e testar — testado por mim em 20/12, funcionando
- [x] ~~Subir o `souin-para-hostgator.zip` na HostGator~~ — **decidido por mim (20/12): não vai para a HostGator**, só Vercel
  - [x] Conferir se a entrega pede o link na HostGator — **confirmado por mim (20/12): não precisa ser lá, só precisa estar no ar**
- [x] Deixar o repositório do GitHub **público** — feito em 20/12
- [ ] Mais para frente: ver se quero um repositório novo, sem os commits antigos
- [x] Apagar os arquivos antigos que não são usados — feito em 21/12
- [x] Tirar o endereço público `souin.vercel.app` — feito em 16/12
- [x] Abrir o site para todos: **https://souin.vercel.app** — feito em 16/12
- [ ] Mostrar a regra do "melhor lugar" (ficha) para alguém da saúde revisar
- [x] ~~Pensar se o "Apagar ficha" também deve apagar o nome guardado~~ — o nome não é mais guardado (16/12)
- [x] A **ficha** começa vazia para cada pessoa — feito em 16/12 (nada fica guardado no aparelho)
- [x] **Testar o QR Code com outro celular de verdade** — testado por mim em 17/12: o outro celular abriu o PDF
- [x] Mais animações no app — todas feitas em 17/12: mapa, anel no SAMU 192, Annie viva no início, Annie falando, toque nos botões, resultado aparecendo, menu e ficha
- [x] Testar todas as animações no meu celular — testado por mim em 17/12, funcionando
