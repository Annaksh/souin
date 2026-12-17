# Conversa de verdade com a Annie: desenho

Data: 16/12/2026

## Para que serve
A conversa com a Annie é o coração do Souin. Ela deixa de ser uma tela de exemplo e vira **uma forma de preencher a ficha conversando**: cada resposta leva à próxima pergunta e, no fim, a Annie indica **o melhor lugar** e **a ficha já sai pronta**, com o resumo e o QR Code (que entra no histórico). Quem prefere continua preenchendo a ficha à mão.

## Forma escolhida
- **A) (a escolhida)** A conversa faz as perguntas que a ficha precisa. Cada resposta **marca a ficha**. No fim, **uma regra só** (a da ficha, `escolherNivel`) escolhe o lugar. A Annie e o resumo **nunca** dão respostas diferentes.
- B) A conversa manteria a regra própria do roteiro antigo e também preencheria a ficha. Descartada: duas regras podem dar lugares diferentes.

## O caminho da conversa
Uma pergunta por vez. A Annie mostra "digitando…" antes de cada balão. A resposta tocada vira um balão da pessoa. A barra mostra "Pergunta X de Y" de verdade.

1. **"Oi, {nome}! O que te traz aqui hoje?"**
   - Estou sentindo alguma coisa no corpo → passo 2
   - Estou mal emocionalmente → caminho de saúde mental
2. **"Para quem é o atendimento?"** Para mim / Para outra pessoa.
   - "Para mim" usa o nome dado na entrada (se houver).
3. **"Quantos anos tem quem precisa de atendimento?"** (campo de número; bebê com menos de 1 ano = 0) → campo `idade`.
4. **"Tem agora algum destes sinais?"** (a lista de alerta) → Sim / Não.
   - Sim → **"Qual deles?"**: tocar no sinal marca a queixa de alerta na ficha e a conversa termina (vai para a emergência).
5. **"O que você está sentindo?"** Tocar em uma ou mais queixas da ficha (Febre, Tosse...) e em **Pronto**. Opção "Outra coisa", que abre um campo de texto (`queixa-outra`).
6. **"Desde quando?"** → `queixa-desde` (as 4 opções da ficha).
7. **"Como está a força do que você sente?"** Leve / Moderada / Forte → `queixa-forca`.
8. **"Está melhorando, igual ou piorando?"** → `queixa-evolucao`.

### O fim
- A Annie fala o lugar escolhido pela regra da ficha: "Pelo que você me contou, o melhor lugar é **{lugar}**: **{unidade}**."
- Em seguida, a pessoa vai para o **Resumo** (lugar, unidade, QR Code e PDF), que **salva no histórico** como sempre.
- **Emergência:** vai primeiro para a tela **"Ligue 192 agora"**, que ganha o botão **"Ver meu resumo para levar"**.
- No Resumo, **"Editar minha ficha"** abre a ficha **já marcada** com as respostas. A pessoa pode completar o resto (sangue, alergias, remédios...).

### Saúde mental (sem ficha)
- **"Você está pensando em se machucar ou em tirar a própria vida?"** Sim → a Annie mostra o **CVV 188** e o **192** (botões que ligam). Não → **"Isso atrapalha seu dia a dia há mais de 2 semanas?"** Sim → **UBS ou CAPS**; Não → **acolhimento** (dicas simples e o 188).
- Os textos vêm do roteiro antigo (`js/perguntas.js`). O final aparece **dentro da conversa**, como último balão da Annie, com os botões.

## Regras
- A ficha marcada pela conversa é a **mesma** ficha da tela "Minha ficha". As respostas da conversa **trocam** as queixas, a força, o "desde quando" e a evolução que estavam marcadas antes. O resto da ficha (sangue, alergias...) fica como está.
- Mesmo atendimento: se a pessoa conversar de novo **sem** apagar a ficha, o histórico **atualiza** o mesmo atendimento.
- **Voltar** desfaz a última resposta.
- **Começar de novo** (ou abrir a conversa outra vez) recomeça do passo 1.
- 🔊 **Ler tudo** e **Ouvir** leem a pergunta da vez. 🎤 responde **sim/não** nas perguntas de sim/não. Nas outras, avisa para tocar na resposta.
- Textos simples, como a Annie fala hoje.

## Mudança na ficha
- A ficha ganha **3 sinais de alerta** nas queixas: "Desmaio ou confusão", "Rosto torto ou fala enrolada" e "Sangramento que não para". A lista de alerta da regra (`ALERTAS`) passa a ter os 5. O aviso vermelho da ficha também aparece para eles.

## Fora do escopo
- Gestante e o caminho "receita, vacina, exame" do roteiro antigo (a ficha não tem esses campos).
- A tela fixa de resultado "Procure a UBS" (`#resultado`) deixa de ser usada e sai.
- Entender frases faladas livremente (o 🎤 continua só com sim/não).

## Decisões deixadas para quem constrói
- Como o código da conversa é dividido em arquivos (sugestão: `js/conversa.js` com o roteiro e a montagem dos balões).
- Os textos exatos de cada balão, desde que simples e no tom da Annie.
