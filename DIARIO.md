# Diário do projeto — Hackathon Tech Girls #1 (Saúde Pública)

Prazo de entrega: **21/12/2026, 23h59**.

---

## 16/12/2026 — O começo

### A ideia
- **Tema do hackathon:** Saúde Pública. A solução precisa ser de tecnologia e atacar um problema real do Brasil.
- **Problema escolhido (por mim):** a **superlotação das UBS** (e das UPAs). Muita gente vai ao lugar errado: vai à UPA com um caso que a UBS resolve, ou vai à UBS com um caso que é emergência.
- **Solução:** um app que faz algumas perguntas simples e diz **para onde ir**: ficar em casa, ir à UBS, ir à UPA ou chamar a emergência (192).
- **Saúde mental:** eu quis juntar psicologia ao projeto. Por isso tem um caminho "Estou mal emocionalmente", que leva à UBS ou ao CAPS, ao CVV (188) e a um exercício de respiração.
- Primeiro pensei em juntar o tema com licitações/PNCP, mas **desisti** para focar só na superlotação.

### Regras que o projeto segue
- Só **dados fictícios**: nada de nome real, CPF ou informação de saúde de ninguém.
- O app **orienta, mas não substitui um profissional de saúde**. Esse aviso fica no rodapé de todas as telas.
- A faixa rosa com "Emergência? Ligue 192" fica **sempre** no topo.
- Precisa rodar na minha hospedagem HostGator. Por isso o app é só HTML, CSS e JavaScript, sem servidor.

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

## 📌 Próximas ideias
- [ ] **Escolher o nome final do app**
  - Minhas ideias (feitas por mim):
    - **Souin**: "saúde em dia"
    - **Suade**: "sua saúde"
    - **Soude**: "só saúde"
  - Outras opções: Pra Onde Vou?, Acolhe, Rumo Saúde, Bússola SUS
- [ ] Revisar o roteiro das perguntas e os textos dos resultados
- [ ] 17/12: testar todos os caminhos e ajustar a triagem
- [ ] 18/12: "Unidades por perto" com dados **fictícios** (horário e "movimento agora")
- [ ] 19/12: virar app instalável (PWA: manifest e service worker) e testar no celular
- [ ] 20/12: publicar na HostGator e criar o repositório público no GitHub
- [ ] 20/12: escrever a descrição da entrega (problema, como ajuda, relevância, tecnologias)
- [ ] 21/12: revisar tudo e enviar o e-mail para comunidade.techgirls@gmail.com
