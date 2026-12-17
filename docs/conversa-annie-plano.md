# Conversa de verdade com a Annie: plano

**Objetivo:** a conversa faz as perguntas da ficha, uma por vez. No fim, marca a ficha e mostra o lugar escolhido pela regra da ficha. Daí saem o resumo com QR Code e o histórico.

**Como:** um arquivo novo, `js/conversa.js`, tem o roteiro e monta os balões. Ele é carregado depois do `resumo.js`, porque usa `lugarPelaFicha()` e `ficha`. A conversa guarda a lista de respostas e **redesenha** o chat a partir dela, por isso o "Voltar" é só tirar a última resposta. A ficha é marcada **no fim** da conversa (`aplicarNaFicha`), então largar no meio não mexe na ficha.

**Desenho:** `docs/conversa-annie-design.md`

## Regras gerais
- Uma regra só decide o lugar: `escolherNivel()` / `lugarPelaFicha()` do `resumo.js`.
- Alertas (5): "Dor no peito", "Falta de ar", "Desmaio ou confusão", "Rosto torto ou fala enrolada", "Sangramento que não para".
- Ao abrir `#conversa`, a conversa recomeça do passo 1.
- Textos simples, no tom da Annie. `textContent` para tudo o que a pessoa digita.

## Cuidados (o que pode dar errado)
1. Idade inválida ("abc", -3, 200): a conversa não avança e a Annie avisa.
2. "Para outra pessoa": o resumo **não** pode mostrar o nome de quem usa o app como se fosse o paciente.
3. O 🎤 numa pergunta que não é sim/não: avisa para tocar na resposta, em vez de tocar no botão errado.
4. Conversar de novo sem apagar a ficha: as queixas antigas são **trocadas** pelas novas (não somadas), e o histórico atualiza o mesmo atendimento.
5. O lugar que a Annie fala tem que ser o **mesmo** do resumo (mesma unidade sorteada).

---

### Tarefa 1: a ficha conhece os 5 alertas
- [ ] `app.html`: 3 queixas novas na ficha, com `data-frase` ("síncope ou confusão mental", "desvio da face ou fala alterada", "sangramento ativo").
- [ ] `css/app.css`: o aviso vermelho da ficha aparece para os 5 alertas.
- [ ] `js/resumo.js`: `ALERTAS` com os 5.
- [ ] Teste: marcar "Desmaio ou confusão" na ficha → aviso vermelho visível e resumo em **emergência**.

### Tarefa 2: a conversa (`js/conversa.js`, `app.html`, `css/app.css`)
- Passos: `inicio`, `quem`, `nome_outro` (só "outra pessoa"; pode pular), `idade`, `alerta`, `qual_alerta`, `queixas`, `desde`, `forca`, `evolucao`; saúde mental: `mente_risco`, `mente_tempo`.
- `aplicarNaFicha(respostas)`: troca queixas, queixa-outra, idade, desde, força, evolução e nome; marca `ficha.dataset.paraOutra` quando é outra pessoa.
- Fim: balão com o lugar e o botão **Ver meu resumo** (`#resumo`); emergência → vai para `#emergencia`, que ganha **Ver meu resumo para levar**.
- Saúde mental: o último balão traz os textos e os botões de ligar (188 / 192), sem mexer na ficha.
- `app.html`: o chat e as respostas ficam vazios (o JS preenche); sai a tela `#resultado`.
- `css/app.css`: saem as animações fixas do exemplo; entram a animação do balão novo, os botões de escolher várias queixas ("chips") e o campo de digitar.
- [ ] Teste no navegador: os caminhos casa, UBS, UPA, emergência e saúde mental; "Voltar"; recomeçar; idade inválida; outra pessoa (com e sem nome); conversar de novo troca as queixas; o lugar da Annie = o lugar do resumo.

### Tarefa 3: voz e microfone com a conversa nova (`js/ligacoes.js`)
- [ ] "Ouvir" funciona nos balões criados depois (um só "ouvinte" na página).
- [ ] 🎤 usa `data-resposta="sim"` / `"nao"`; sem isso na pergunta da vez, avisa "Toque na resposta".
- [ ] Teste com voz e microfone de mentira.

### Tarefa 4: diário, fotos, git e publicar
- [ ] Rodar de novo os testes antigos (histórico e atualizar a página).
- [ ] `DIARIO.md` com o JavaScript explicado linha por linha.
- [ ] Fotos para os esboços (`esboco-34` em diante).
- [ ] Commit, push e `vercel deploy --prod`.
