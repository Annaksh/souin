# Plano de construção: app Annie

> Siga as tarefas em ordem e marque as caixinhas (`- [ ]`) conforme for fazendo.

**Objetivo:** construir o app de triagem com a assistente Annie (celular) e a página de apresentação (computador), conforme a especificação.

**Arquitetura:** duas páginas estáticas (`index.html` e `app.html`) feitas com scripts clássicos (`<script src>`, sem módulos), que funcionam abrindo o arquivo direto. A lógica que dá para testar (roteiro, triagem, voz, resumo, ficha e mapa) fica em funções puras, separadas das funções que desenham as telas.

**Tecnologias:** HTML, CSS e JavaScript puros, a fonte DM Sans (Google Fonts), `qrcode-generator` 1.4.4 (MIT, arquivo local) e os testes com `node --test` (Node 26, já instalado).

**Especificação:** [`docs/especificacao-app-annie.md`](especificacao-app-annie.md). Leia antes de começar.

## Restrições gerais (valem para todas as tarefas)

- Sem framework, sem npm e sem build. Scripts clássicos, que funcionam em `file://`.
- Toda a interface em português do Brasil. A voz usa `lang = "pt-BR"`.
- Paleta: `#314C3B`, `#4C6B55`, `#6D8C73`, `#92AA97`, `#BDC9B8`, `#E2DED2` e `#F7F3EA`. Fundo creme `#F7F3EA`, sem branco puro em áreas grandes. Fonte DM Sans.
- O nome do app fica só em `NOME_APP = "Souin"` (`js/roteiro.js`).
- Dado digitado pela pessoa (nome, ficha) entra na tela **só** por `textContent` ou `value`, nunca por `innerHTML`.
- Botões com altura mínima de 48px, contraste AA e `prefers-reduced-motion` desligando as animações.
- Cada fala nova da Annie fica numa região `aria-live="polite"`.
- Aviso fixo no app: "Este app orienta, mas não substitui um profissional de saúde." Atalho "Emergência? Ligue 192" (`tel:192`) visível em todas as telas do app.
- Dados fictícios: unidades, ruas e nomes de pessoas. Só o 192, o 136 e o 188 são números reais.
- **Sem commits** (combinado com a autora): no lugar de "commit", cada tarefa termina num *ponto de conferência*.
- O JavaScript é explicado à autora na conversa, se ela pedir. O `DIARIO.md` não é alterado.
- Print de cada tela nova importante, com nome fictício (por exemplo "Maria"), em `C:\Users\USER\Desktop\Hackathon Saúde\Esboços`.

**Comandos de conferência:**
- Testes: `node --test tests/`
- Print de uma página (celular), saindo em `<saida>.png`:
  `"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars --window-size=420,900 --virtual-time-budget=5000 --screenshot=<saida>.png "file:///C:/Users/USER/.vscode/10%20HACKATHON%20SAUDE/<pagina>"`
- Para fotografar um estado específico (por exemplo, um resultado), crie no scratchpad uma cópia da página com `<base href="file:///C:/Users/USER/.vscode/10%20HACKATHON%20SAUDE/">` e um `<script>` no fim que chama a função da tela.

## Pontos de atenção (o que mais pode dar errado com quem usa)

1. **Fala com acento, maiúscula ou pontuação** ("NÃO!", "nao", "Sim, tem"): o reconhecimento precisa entender do mesmo jeito. O teste está na Tarefa 6.
2. **`localStorage` bloqueado** (aba anônima, navegador restrito) ou com JSON estragado: o app tem que continuar funcionando, só sem salvar. O teste está na Tarefa 3.
3. **Ficha muito longa** estourando o QR Code: o texto do QR é cortado num limite e termina com "…". O teste está na Tarefa 7.
4. **"Voltar" na primeira pergunta** ou depois do resultado: não quebra nada e desfaz exatamente uma resposta. O teste está na Tarefa 1.
5. **Celular sem voz em pt-BR ou sem `speechSynthesis`/reconhecimento:** o 🔊 e o 🎤 somem, e os botões continuam funcionando. O teste está na Tarefa 6.

---

### Tarefa 0: HTML e CSS das duas páginas (16/12): feita

Já existem, sem lógica:
- `css/base.css`: paleta, DM Sans, `.botao`, `.etiqueta`, `.so-leitor` e o piscar da Annie.
- `css/app.css` e `app.html`: a animação da logo (`.splash`, só CSS), as telas `#nome`, `#inicio`, `#conversa` e `#resultado`, trocadas só com `:target` (provisório), o menu de baixo e o atalho do 192.
- `css/site.css` e `index.html`: a página do computador, com o app num `<iframe>` dentro da moldura de celular. Ela redireciona para o app quando a tela tem até 768px.
- A Annie está em `<symbol id="annie-alegre|annie-atenta|annie-calma">` dentro das duas páginas, até o `annie.js` existir.
- O QR Code ainda é de mentira (`.qr__codigo`).

Nas tarefas seguintes, **reaproveite essas classes e esse HTML** em vez de criar outros. O JavaScript passa a montar as telas usando essa mesma estrutura, e a troca por `:target` sai do CSS na Tarefa 4. O `css/estilo.css` antigo já foi apagado. Os `js/` antigos continuam até a Tarefa 1.

### Tarefa 1: base, roteiro e lógica da triagem (17/12)

**Arquivos:**
- Apagar: `index.html` (o antigo), `css/estilo.css`, `js/app.js`, `js/desenhos.js`, `js/perguntas.js`. Antes de apagar, leve o conteúdo do roteiro para `js/roteiro.js`.
- Criar: `js/roteiro.js`, `js/triagem.js`, `js/util.js`, `css/base.css`, `tests/carregar.js`, `tests/triagem.test.js`, `tests/util.test.js`

**Interfaces:**
- Produz:
  - `NOME_APP: string` (= `"Souin"`).
  - `ROTEIRO: { [id]: { fala: string, apoio?: string, lista?: string[], expressao?: "alegre"|"atenta"|"calma", opcoes: { texto: string, vai: string, cuidado?: boolean, forte?: boolean, palavras?: string[] }[] } }`.
  - `RESULTADOS: { [id]: { nivel: "casa"|"ubs"|"upa"|"emergencia", lugar: string, fala: string, fazer: string[], piorar?: string, ligar?: { numero: string, texto: string }[], respirar?: boolean, expressao: "alegre"|"atenta"|"calma" } }`.
  - `SOBE_UM = { casa: "ubs" }`.
  - `NOMES_NIVEL = { casa: "Em casa", ubs: "UBS", upa: "UPA", emergencia: "Emergência" }`.
  - `criarTriagem() -> Triagem`, em que `Triagem = { historico: { id: string, indice: number }[], atual: string }`.
  - `passoAtual(t) -> { tipo: "pergunta", id, pergunta } | { tipo: "resultado", id, resultado }`.
  - `responder(t, indice) -> Triagem` (novo objeto, não altera o anterior).
  - `voltar(t) -> Triagem`.
  - `numeroDaPergunta(t) -> number`.
  - `respostasDadas(t) -> { pergunta: string, resposta: string }[]`.
  - `normalizar(texto) -> string` (sem acento, minúsculo, sem pontuação).
  - `saudacao(hora) -> "Bom dia"|"Boa tarde"|"Boa noite"`.
  - `ehCelular(largura) -> boolean`.
  - `carregar(arquivos: string[], nomes: string[]) -> object` (só nos testes).

- [ ] **Passo 1: criar `tests/carregar.js`**
  Junta os arquivos pedidos numa string só, roda num `vm.createContext({ console })` e devolve `{nome1, nome2...}`, avaliando no fim `globalThis.__saida = { ${nomes.join(",")} }`. Os caminhos são relativos à raiz do projeto.

- [ ] **Passo 2: escrever os testes que falham** (`tests/triagem.test.js`, com `node:test` e `node:assert/strict`)
  ```js
  // índices das opções: inicio[0]="no corpo"; quem[0]=adulto, quem[1]=criança, quem[2]=idoso;
  // alerta[0]=Sim, alerta[1]=Não; intensidade[4]="Incomoda, mas dá para fazer as coisas"; tempo[0]="Hoje ou ontem"
  test("adulto com caso leve recente fica em casa", () => {
    let t = criarTriagem();
    for (const i of [0, 0, 1, 4, 0]) t = responder(t, i);
    assert.equal(passoAtual(t).tipo, "resultado");
    assert.equal(passoAtual(t).id, "casa");
  });
  test("criança com o mesmo caso sobe para a UBS", () => { /* mesmos índices, com quem=1 */ assert.equal(passoAtual(t).id, "ubs"); });
  test("idoso com o mesmo caso sobe para a UBS", () => { /* quem=2 */ });
  test("sinal de alerta leva à emergência", () => { /* [0,0,0] */ assert.equal(passoAtual(t).id, "emergencia"); });
  test("voltar desfaz exatamente uma resposta", () => { /* depois de [0,0], voltar → atual === "quem" e numeroDaPergunta === 2 */ });
  test("voltar na primeira pergunta não quebra", () => { assert.equal(voltar(criarTriagem()).atual, "inicio"); });
  test("voltar depois do resultado volta para a última pergunta", () => {});
  test("responder não altera a triagem anterior", () => {});
  test("respostasDadas devolve pergunta e resposta em texto", () => {});
  test("o roteiro não tem gestante", () => { assert.ok(!JSON.stringify(ROTEIRO).toLowerCase().includes("gestante")); });
  test("todo 'vai' aponta para uma pergunta ou um resultado que existe", () => {});
  ```
  `tests/util.test.js`: `normalizar("Não, NENHUM!") === "nao nenhum"`; `saudacao(8) === "Bom dia"`, `saudacao(13) === "Boa tarde"`, `saudacao(20) === "Boa noite"`, `saudacao(3) === "Boa noite"`; `ehCelular(768) === true` e `ehCelular(769) === false`.

- [ ] **Passo 3: rodar e ver falhar.** `node --test tests/` → FAIL (funções não definidas).

- [ ] **Passo 4: escrever `js/roteiro.js`**
  Levar o roteiro de `js/perguntas.js`, com estas mudanças:
  - O campo `titulo` vira `fala`, escrita como a Annie falaria, simples e sem termo médico.
  - `quem` passa a ter só três opções: `"Para mim ou outro adulto"`, `"Para uma criança"` (`cuidado: true`) e `"Para uma pessoa idosa (60 anos ou mais)"` (`cuidado: true`).
  - Sai `"Gestante com sangramento ou perda de líquido"` da lista do `alerta`.
  - `alerta`, `emergencia` e `mente_crise` usam `expressao: "atenta"`; `mente_*` e a respiração usam `"calma"`; o resto usa `"alegre"`.
  - Opções de sim e não ganham `palavras: ["sim"]` e `palavras: ["nao", "nenhum"]`.
  - `RESULTADOS` vem dos resultados atuais (`emergencia`, `upa`, `ubs`, `ubs_rotina`, `casa`, `mente_crise`, `mente_caps`, `mente_acolhe`), com `lugar` e `fala` reescritos na voz da Annie. `mente_crise` tem `nivel: "emergencia"` e `ligar` com 188 e 192.

- [ ] **Passo 5: escrever `js/triagem.js` e `js/util.js`**
  - `passoAtual` procura `atual` primeiro em `ROTEIRO` e depois em `RESULTADOS`.
  - Regra do cuidado: se alguma opção escolhida no histórico tem `cuidado: true` e o destino é uma chave de `SOBE_UM`, o resultado vira `SOBE_UM[destino]`.
  - `normalizar` usa `normalize("NFD")`, tira os acentos, deixa tudo minúsculo, troca pontuação por espaço e junta os espaços repetidos.

- [ ] **Passo 6: escrever `css/base.css`**
  Variáveis da paleta (`--verde-escuro: #314C3B`, `--verde: #4C6B55`, `--verde-medio: #6D8C73`, `--verde-claro: #92AA97`, `--salvia: #BDC9B8`, `--bege: #E2DED2`, `--creme: #F7F3EA`), DM Sans, cores dos níveis com contraste AA sobre o creme (`--casa`, `--ubs` azul, `--upa` âmbar, `--emergencia` vermelho), botão em pílula (`.botao`, `.botao--claro`), `:focus-visible` e o bloco de `prefers-reduced-motion`.

- [ ] **Passo 7: rodar.** `node --test tests/` → todos PASS.

- [ ] **Ponto de conferência:** testes passando, e os arquivos antigos removidos só depois de o roteiro estar em `js/roteiro.js`.

### Tarefa 2: a Annie em SVG (17/12)

**Arquivos:** criar `js/annie.js` e `tests/annie.test.js`

**Interfaces:**
- Produz: `desenharAnnie(expressao: "alegre"|"atenta"|"calma", titulo?: string) -> string` (SVG com `viewBox="0 0 200 220"` e `data-expressao`). Sem `titulo`, sai com `aria-hidden="true"`; com `titulo`, sai com `role="img"` e `<title>`.

- [ ] **Passo 1: testes que falham.**
  ```js
  test("desenha a expressão pedida", () => assert.match(desenharAnnie("atenta"), /data-expressao="atenta"/));
  test("expressão desconhecida vira alegre", () => assert.match(desenharAnnie("brava"), /data-expressao="alegre"/));
  test("a calma tem olhos fechados", () => assert.doesNotMatch(desenharAnnie("calma"), /class="olhos"/));
  test("sem título fica escondida do leitor de tela", () => assert.match(desenharAnnie("alegre"), /aria-hidden="true"/));
  ```
- [ ] **Passo 2:** `node --test tests/annie.test.js` → FAIL.
- [ ] **Passo 3: escrever `desenharAnnie`**
  Usar os traços aprovados no esboço `esboco-3-annie-expressoes.png`: cabelo solto `#E9C46A`/`#E0B95C`, franja reta, olho azul `#3B82F6` e moletom `#6D8C73` com gola `#4C6B55`. As partes iguais nas três expressões ficam em constantes, e a boca, os olhos e as sobrancelhas variam por expressão.
- [ ] **Passo 4:** testes PASS.
- [ ] **Ponto de conferência:** salvar no scratchpad uma página com as três expressões, tirar print e conferir se ficou igual ao esboço aprovado.

### Tarefa 3: ficha e nome salvos no celular (17/12)

**Arquivos:** criar `js/ficha.js` e `tests/ficha.test.js`

**Interfaces:**
- Produz:
  - `CHAVE_FICHA = "annie.ficha"`.
  - `Ficha = { nome?, sangue?, alergias?, remedios?, doencas?, contato? }` (todos `string`).
  - `lerFicha(armazem = globalThis.localStorage) -> Ficha` (devolve `{}` se não houver nada ou se der erro).
  - `salvarFicha(ficha, armazem) -> boolean`.
  - `apagarFicha(armazem) -> boolean`.

- [ ] **Passo 1: testes que falham** (com um armazém falso: `{ dados: {}, getItem, setItem, removeItem }`)
  - Salvar e ler devolve o mesmo objeto.
  - Ler sem nada salvo devolve `{}`.
  - JSON estragado (`setItem(CHAVE_FICHA, "{oi")`) devolve `{}`.
  - Armazém que lança erro em tudo: `lerFicha` devolve `{}`, e `salvarFicha` e `apagarFicha` devolvem `false`, sem lançar.
  - `salvarFicha` descarta os campos vazios e os espaços nas pontas.
- [ ] **Passo 2:** FAIL.
- [ ] **Passo 3:** escrever as funções com `try/catch`.
- [ ] **Passo 4:** PASS.
- [ ] **Ponto de conferência.**

### Tarefa 4: `app.html`, abertura, nome e início (17/12)

**Arquivos:** criar `app.html`, `css/app.css`, `js/app.js` e `img/icone.svg` (substituir pelo ícone novo, nas cores da paleta)

**Interfaces:**
- Consome: `NOME_APP`, `desenharAnnie`, `lerFicha`/`salvarFicha`, `saudacao` e `ehCelular`.
- Produz (em `js/app.js`):
  - `mostrarTela(nome: "inicio"|"conversa"|"resultado"|"resumo"|"ficha"|"mapa", ...dados)`: troca a tela e põe o foco no `h1`.
  - `mostrarAbertura(aoTerminar: () => void)`.
  - `pedirNome()`.
  - `mostrarInicio()`.

- [ ] **Passo 1: estrutura do `app.html`**
  - Atalho do 192 no topo e `<main id="tela">`.
  - Menu de baixo, com `<nav aria-label="Menu">`: Início · Mapa · botão central com a Annie (conversar) · Ficha.
  - O aviso fixo.
  - Scripts nesta ordem: `util`, `roteiro`, `triagem`, `annie`, `ficha`, `voz`, `resumo`, `mapa`, `vendor/qrcode` e `app`. Os arquivos que ainda não existem entram nas tarefas seguintes.
- [ ] **Passo 2: abertura**
  - Só se `ehCelular(innerWidth)`. Tela cheia em `#314C3B`, a Annie alegre aparecendo, `NOME_APP` e "Oi! Eu sou a Annie."
  - Some sozinha em 2000ms, e um toque em qualquer lugar pula.
  - Com `prefers-reduced-motion`, sem animação e com 800ms.
  - Depois: se `lerFicha().nome` existir, vai para `mostrarInicio()`; senão, para `pedirNome()`.
- [ ] **Passo 3: `pedirNome`**
  Fundo `#BDC9B8`, a Annie, "Como posso te chamar?", um `<input>` com `<label>` e os botões "Continuar" e "Pular". O nome é salvo com `salvarFicha({...lerFicha(), nome})`.
- [ ] **Passo 4: `mostrarInicio`**
  - Topo `#4C6B55` com curva, `saudacao(new Date().getHours())` e o nome (ou só a saudação).
  - Cartão "Como você está se sentindo hoje?" com o botão "Conversar com a Annie".
  - "Onde ser atendido": os quatro lugares, deslizando para o lado.
  - "Perto de você": um espaço reservado, que a Tarefa 9 preenche.
- [ ] **Passo 5: conferir**
  - Print a 420px com o nome "Maria" salvo, mostrando a abertura e o início.
  - Print a 1280px: no computador não aparece a abertura.
  - Os dois prints vão para a pasta Esboços (`esboco-4-abertura.png` e `esboco-5-inicio.png`).
- [ ] **Ponto de conferência:** `node --test tests/` continua PASS.

### Tarefa 5: conversa e resultado (18/12)

**Arquivos:** modificar `js/app.js` e `css/app.css`

**Interfaces:**
- Consome: `criarTriagem`, `passoAtual`, `responder`, `voltar`, `numeroDaPergunta` e `desenharAnnie`.
- Produz: `iniciarConversa()`, `mostrarPasso(t: Triagem)` e `mostrarResultado(t: Triagem)`. A triagem atual fica em `let triagemAtual`.

- [ ] **Passo 1: `mostrarPasso`**
  - Topo com a Annie pequena (com a expressão do passo), "Annie" e "Pergunta N".
  - As falas anteriores aparecem como balões (Annie à esquerda, pessoa à direita).
  - A fala atual vem com `apoio` e `lista`, quando houver.
  - As opções aparecem em pílulas grandes. A opção `forte` usa a cor de emergência.
  - Botão "Voltar" visível, a partir da 2ª pergunta.
- [ ] **Passo 2: `mostrarResultado`**
  - A Annie com a `expressao` do resultado, o `lugar` com a cor do `nivel`, a `fala`, a lista `fazer` e o `piorar`.
  - Botões `ligar` (`tel:`).
  - Respiração, se `respirar`, com a Annie calma e um círculo que enche e esvazia em ciclos de 4s.
  - "Ver no mapa" (UBS e UPA), "Gerar resumo para a unidade" e "Começar de novo".
- [ ] **Passo 3: conferir**
  Prints a 420px de uma pergunta com lista (`alerta`), de um resultado de emergência e de um resultado de UBS. Conferir que o atalho do 192 aparece em todos. Salvar `esboco-6-conversa.png` e `esboco-7-resultado.png`.
- [ ] **Ponto de conferência.**

### Tarefa 6: voz (18/12)

**Arquivos:** criar `js/voz.js` e `tests/voz.test.js`; modificar `js/app.js`

**Interfaces:**
- Produz:
  - `entenderFala(fala: string, opcoes: Opcao[]) -> number`: o índice da opção, ou `-1`.
  - `podeFalar() -> boolean`.
  - `podeOuvir() -> boolean`.
  - `falar(texto: string)`.
  - `ouvir(aoEntender: (texto: string) => void, aoFalhar: () => void)`.

- [ ] **Passo 1: testes que falham** (com `ROTEIRO.alerta.opcoes` e `ROTEIRO.inicio.opcoes`)
  ```js
  assert.equal(entenderFala("NÃO!", alerta), 1);
  assert.equal(entenderFala("nao, nenhum desses", alerta), 1);
  assert.equal(entenderFala("sim tem", alerta), 0);
  assert.equal(entenderFala("banana", alerta), -1);
  assert.equal(entenderFala("", alerta), -1);
  assert.equal(entenderFala("to mal emocionalmente", inicio), 1);
  // empate entre opções → -1
  ```
  Também: com `globalThis.speechSynthesis` indefinido, `podeFalar() === false`; sem `SpeechRecognition` e sem `webkitSpeechRecognition`, `podeOuvir() === false`.
- [ ] **Passo 2:** FAIL.
- [ ] **Passo 3: `entenderFala`**
  - As palavras-chave de cada opção são `opcao.palavras` ou, na falta delas, as palavras do `texto` com 4 letras ou mais, tudo passado por `normalizar`.
  - A pontuação de uma opção é quantas palavras-chave aparecem na fala normalizada.
  - Vence a maior pontuação, desde que seja maior que zero e única.
- [ ] **Passo 4: voz no app**
  - `falar` usa `speechSynthesis`, com `lang = "pt-BR"`, `rate = 0.95` e a primeira voz `pt-BR`, se existir.
  - 🔊 em cada balão da Annie. Um botão "Ler tudo" no topo da conversa liga e desliga a leitura automática.
  - 🎤 "Toque e fale" só aparece se `podeOuvir()`. Quando entende, chama `responder`. Quando não entende, a Annie diz "Não entendi, pode tocar numa das opções?".
  - Se `podeFalar()` for falso, os 🔊 não aparecem.
- [ ] **Passo 5:** PASS, e conferir no navegador que o 🔊 lê em português.
- [ ] **Ponto de conferência.**

### Tarefa 7: resumo, PDF e QR Code (19/12)

**Arquivos:** criar `js/resumo.js`, `tests/resumo.test.js` e `js/vendor/qrcode.js` (baixar `https://unpkg.com/qrcode-generator@1.4.4/qrcode.js`, ler o arquivo e manter o cabeçalho de licença MIT); modificar `js/app.js` e `css/app.css`

**Interfaces:**
- Consome: `respostasDadas`, `passoAtual` e `lerFicha`.
- Produz:
  - `montarResumo({ respostas, resultado, ficha, quando: Date }) -> { quando: string, respostas, lugar: string, nivel: string, ficha: { rotulo: string, valor: string }[] }`. O `quando` sai no formato `"16/12/2026 14:30"`, e a `ficha` traz só os campos preenchidos, com os rótulos "Nome", "Tipo sanguíneo", "Alergia a remédio", "Remédios que toma", "Doenças" e "Contato de emergência".
  - `textoDoQr(resumo, limite = 900) -> string`. A linha do resultado usa `NOMES_NIVEL[resumo.nivel]`.
  - `mostrarResumo()` (em `app.js`).

- [ ] **Passo 1: testes que falham** (com `quando: new Date(2026, 11, 16, 14, 30)` e o resultado `ubs`)
  - `textoDoQr` começa com `"Resumo Souin - 16/12/2026 14:30"` e contém `"Resultado: UBS"` e uma linha `"- <pergunta>: <resposta>"` para cada resposta.
  - Uma ficha com alergias de 3000 letras → `textoDoQr(...).length <= 900`, terminando em `"…"`.
  - Ficha vazia → nenhuma linha "Ficha".
  - `montarResumo` descarta os campos vazios da ficha.
- [ ] **Passo 2:** FAIL.
- [ ] **Passo 3:** escrever as funções.
- [ ] **Passo 4: `mostrarResumo`**
  - A folha tem título, data, resultado, respostas, ficha, QR Code e o aviso "Resumo feito pela própria pessoa. Não é diagnóstico."
  - QR Code: `qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"]`, depois `qrcode(0, "M")`, `addData(texto, "Byte")`, `make()` e `createSvgTag({ scalable: true })`, inserido com `innerHTML`. Pode, porque o SVG é gerado pela biblioteca a partir de bytes, e não de HTML digitado.
  - "Gerar PDF" → `window.print()`. O `@media print` mostra só a `.folha-resumo`, em A4 e sem o menu.
- [ ] **Passo 5:** PASS. Ler o QR Code do print com a câmera do celular e conferir os acentos. Salvar `esboco-8-resumo.png`.
- [ ] **Ponto de conferência.**

### Tarefa 8: tela da ficha (19/12)

**Arquivos:** modificar `js/app.js` e `css/app.css`

**Interfaces:**
- Consome: `lerFicha`, `salvarFicha` e `apagarFicha`.
- Produz: `mostrarFicha()`.

- [ ] **Passo 1:** formulário com `<label>` em cada campo:
  - nome;
  - tipo sanguíneo, em `<select>` com A+, A−, B+, B−, AB+, AB−, O+, O− e "Não sei";
  - alergia a remédio, remédios que toma, doenças e contato de emergência.
  
  Botões "Salvar" e "Apagar tudo" (este pede confirmação com `confirm`), e o texto "Fica só no seu celular. Ninguém mais vê." Se `salvarFicha` devolver `false`: "Não consegui salvar neste celular, mas você pode usar o app normalmente."
- [ ] **Passo 2:** conferir que, depois de salvar, o resumo da Tarefa 7 mostra a ficha. Print com dados fictícios: `esboco-9-ficha.png`.
- [ ] **Ponto de conferência.**

### Tarefa 9: mapa fictício (19/12)

**Arquivos:** criar `js/mapa.js` e `tests/mapa.test.js`; modificar `js/app.js` e `css/app.css`

**Interfaces:**
- Produz:
  - `UNIDADES: { id, nome, tipo: "ubs"|"upa"|"ps", distanciaM: number, horario: string, movimento: "tranquilo"|"moderado"|"cheio", x: number, y: number }[]`: de 5 a 7 unidades, com nomes fictícios.
  - `TIPO_DO_NIVEL = { ubs: "ubs", upa: "upa", emergencia: "ps" }`.
  - `unidadesPorTipo(tipo: "todas"|"ubs"|"upa"|"ps") -> Unidade[]`, da mais perto para a mais longe.
  - `maisProxima(tipo) -> Unidade`.
  - `desenharMapa(unidades) -> string` (SVG).
  - `mostrarMapa(tipo = "todas")` (em `app.js`).

- [ ] **Passo 1: testes que falham**
  - `unidadesPorTipo("todas")` vem em ordem crescente de `distanciaM`.
  - `unidadesPorTipo("ubs")` só tem `tipo === "ubs"`.
  - `maisProxima("upa").tipo === "upa"`.
  - Há pelo menos uma unidade de cada tipo.
- [ ] **Passo 2:** FAIL.
- [ ] **Passo 3:** escrever os dados e as funções. O mapa é um bairro inventado em SVG (ruas, praça, "Você está aqui" e alfinetes com a cor de cada tipo), com o selo "Mapa e unidades fictícios".
- [ ] **Passo 4: `mostrarMapa`**
  - Filtros em pílula (Todas · UBS · UPA · Pronto-socorro).
  - Lista com nome, distância ("800 m"), horário e movimento.
  - O telefone mostra "número fictício" e não liga.
  - O "Ver no mapa" do resultado abre `mostrarMapa(TIPO_DO_NIVEL[nivel])`.
  - O "Perto de você" do início usa `maisProxima("ubs")`.
- [ ] **Passo 5:** PASS. Salvar `esboco-10-mapa.png`.
- [ ] **Ponto de conferência.**

### Tarefa 10: página do computador (20/12)

**Arquivos:** criar `index.html` e `css/site.css`, e as capturas em `img/telas/*.png`; criar `js/site.js`

**Interfaces:**
- Consome: `ehCelular`, `desenharAnnie` e `qrcode`.
- Produz: o redirecionamento `if (ehCelular(innerWidth)) location.replace("app.html")`, que roda **no `<head>`**, antes de desenhar a página.

- [ ] **Passo 1: seções, nesta ordem**
  1. Topo: logo e "Abrir o app".
  2. Destaque: título, frase, "Abrir o app", o QR Code para `app.html` e a captura do início.
  3. Como funciona: 3 passos com capturas.
  4. Conheça a Annie: as três expressões, a voz e a fala simples.
  5. Resumo para a unidade.
  6. Mapa: "Dados fictícios".
  7. Rodapé com os avisos.
  
  O QR Code usa `new URL("app.html", location.href).href`. Em `file://` ele não abre no celular, mas depois de publicar abre: anotar isso no README.
- [ ] **Passo 2:** "Abrir o app" abre um `<dialog>` com uma moldura de celular de 390×780 e um `<iframe src="app.html">`, com o botão "Fechar" e o fechamento pelo Esc.
- [ ] **Passo 3: capturas**
  Gerar os prints do app a 390px, com o nome fictício "Maria", em `img/telas/` (início, conversa, resultado, resumo e mapa). Cada imagem com menos de 150 KB, em PNG otimizado ou WebP.
- [ ] **Passo 4: conferir**
  - Print a 1280px da página inteira.
  - Print a 420px de `index.html`: tem que cair no app.
  - Salvar `esboco-11-site-computador.png`.
- [ ] **Ponto de conferência.**

### Tarefa 11: publicar, PWA (se der tempo) e revisão final (20 e 21/12)

**Arquivos:** criar `manifest.webmanifest` e `sw.js` (opcional); modificar `README.md`

- [ ] **Passo 1 (opcional):**
  - Manifest com `name: "Souin"`, `start_url: "app.html"`, `display: "standalone"`, `background_color: "#F7F3EA"`, `theme_color: "#314C3B"` e o ícone.
  - `sw.js` faz o cache dos arquivos do app (*cache-first*), e o registro só acontece em `https:`.
- [ ] **Passo 2:** README com o que é o projeto, como abrir, a observação sobre os dados fictícios e a lista de arquivos.
- [ ] **Passo 3: revisão**
  - `node --test tests/` → PASS.
  - Percorrer todos os caminhos do roteiro no celular de verdade.
  - Testar o 🔊 e o 🎤 no Android.
  - Fazer um PDF de verdade pelo celular.
  - Ler o QR Code.
  - Testar com "reduzir movimento" ligado.
  - Conferir se aparece alguma palavra em inglês na interface.
- [ ] **Passo 4:** publicar na HostGator (subir `index.html`, `app.html`, `css/`, `js/`, `img/`, o manifest e o `sw.js`) e conferir o https. Só então, com o pedido da autora, fazer o commit e criar o repositório.
