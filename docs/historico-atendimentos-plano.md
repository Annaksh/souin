# Histórico de atendimentos: plano

**Objetivo:** guardar cada resumo no celular e mostrar uma lista (data + unidade) que reabre a tela de Resumo completa.

**Como:** um arquivo novo `js/historico.js` cuida de guardar, ler e apagar (no `localStorage`) e da tela `#historico`. O `js/resumo.js` salva o atendimento ao montar o resumo e sabe mostrar um resumo guardado.

**Ferramentas:** HTML, CSS e JavaScript puro, como o resto do app. Testes com `node` (lógica) e fotos com o Edge sem janela (telas).

**Desenho:** `docs/historico-atendimentos-design.md`

## Regras gerais
- Lista: só a **data** e a **unidade** (ou o lugar, quando não há unidade), o mais recente primeiro.
- Editar e salvar no mesmo atendimento **atualiza**; ficha zerada (evento `reset` da ficha) = **atendimento novo**.
- Guardado só no celular, chave `souin-historico`.
- Textos em português simples; comentários curtos no código.

## Cuidados (o que pode dar errado)
1. Navegador que bloqueia o `localStorage` (ou dado estragado): o app não pode quebrar; o histórico aparece vazio.
2. Ficha vazia: não gera item no histórico (seria um atendimento sem nada).
3. Atendimento aberto pelo histórico e depois a pessoa salva a ficha de agora: o resumo novo tem que aparecer, e não o antigo.
4. Voltar do resumo antigo leva ao histórico; voltar do resumo normal leva à ficha.
5. Muitos atendimentos: a lista rola normalmente.

---

### Tarefa 1: guardar, ler e apagar (`js/historico.js`)
- [ ] Teste em node (`localStorage` de mentira): salvar 2 atendimentos → `lerHistorico()` devolve 2, o mais novo primeiro; salvar de novo com o mesmo `id` → continua 2, com os dados novos; `apagarHistorico()` → 0; dado estragado ou `localStorage` que dá erro → `[]` sem quebrar.
- [ ] Rodar e ver falhar.
- [ ] Escrever: `lerHistorico() -> [{ id, dados }]`, `salvarNoHistorico(id, dados)`, `apagarHistorico()`, `novoIdAtendimento() -> texto`.
- [ ] Rodar e ver passar.

### Tarefa 2: salvar ao montar o resumo e reabrir um antigo (`js/resumo.js`)
- [ ] `idAtendimento` começa `null`; volta a `null` no `reset` da ficha (junto com o sorteio).
- [ ] Ao montar o resumo com a ficha preenchida: cria o `id` se não houver e chama `salvarNoHistorico`.
- [ ] `abrirDoHistorico(id)`: guarda os dados escolhidos e vai para `#resumo`; o resumo mostra esses dados, esconde "Editar minha ficha" e o aviso de ficha vazia, e a seta volta para `#historico`. Depois de mostrado, volta ao modo normal (cuidado 3).

### Tarefa 3: a tela e os botões (`app.html`, `css/app.css`, `js/historico.js`)
- [ ] Na ficha: link "Ver histórico de atendimentos" depois de "Salvar ficha".
- [ ] Tela `#historico`: topo com voltar para a ficha, título, "Guardado só neste celular", lista, mensagem de vazio (com link para a ficha) e "Apagar histórico" (com confirmação).
- [ ] A lista é montada toda vez que a tela abre.
- [ ] Teste: fotos da tela vazia, da lista e de um resumo aberto pelo histórico.

### Tarefa 4: diário, git e publicar
- [ ] Entrada no `DIARIO.md` com o JavaScript explicado linha por linha.
- [ ] Commit, push e `vercel deploy --prod`.
