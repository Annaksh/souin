# Página de apresentação e app separados: plano

**Objetivo:** `souin.vercel.app` mostra sempre a página de apresentação (computador e celular); `souin.vercel.app/app.html` é o app, que pode ser instalado.

**Como:** tirar o pulo automático do `index.html`; o app vira PWA (`manifest.webmanifest` + `sw.js` + ícones PNG); a página ganha "Instalar o Souin" (com passo a passo no iPhone) e um QR Code de verdade que abre o app.

**Desenho:** `docs/site-e-app-separados-design.md`

## Regras gerais
- O `sw.js` busca **primeiro na internet** (nunca prende uma versão velha) e só usa o guardado sem internet.
- O manifest abre em `app.html`, em tela cheia (`standalone`), com a cor `#314C3B`.
- Tudo com caminhos relativos (funciona igual na HostGator).
- Os testes de PWA precisam de um servidor (`http://localhost`), porque o `file:///` não aceita service worker.

## Cuidados (o que pode dar errado)
1. Depois de uma mudança, o app instalado mostrar a versão velha.
2. A página de apresentação quebrar ou passar da largura no celular (ela nunca foi vista lá).
3. O botão "Instalar" aparecer onde não dá para instalar, ou continuar aparecendo com o app já instalado.
4. O QR Code levar para o endereço errado (ele tem que apontar para o `app.html` **do mesmo site** em que a página está).
5. O carrossel abrir uma tela que não existe.

---

### Tarefa 1: a página aparece no celular (`index.html`, `css/site.css`, `js/site.js`)
- [ ] Teste: abrir o `index.html` com 390 px → **continua** no index; nada passa da largura; o carrossel não tem `#resultado`; o QR é de verdade e aponta para `app.html` do mesmo endereço.
- [ ] Tirar o pulo; trocar "Resultado" por "Mapa" no carrossel; botão "APP" vira "Abrir o app"; QR de verdade com `qrcode.js` (o mesmo do app).
- [ ] Ajustar o CSS do celular, se a foto mostrar problema.

### Tarefa 2: o app vira instalável (`manifest.webmanifest`, `sw.js`, `img/icone-192.png`, `img/icone-512.png`, `img/icone-180.png`)
- [ ] Teste (com servidor): o Edge diz que o app **pode ser instalado** (nenhum erro de instalação); o `sw.js` fica ativo; depois de mudar um arquivo, a página nova aparece.
- [ ] Criar os ícones a partir do `img/icone.svg`, o manifest e o `sw.js`; ligar nas duas páginas (`<link rel="manifest">`, `apple-touch-icon`, registro do `sw.js`).

### Tarefa 3: "Instalar o Souin" (`index.html`, `js/site.js`, `css/site/destaque.css`)
- [ ] Teste: com o aviso de instalação do navegador (de mentira) → o botão aparece e chama a instalação; com iPhone (de mentira) → aparece o passo a passo; com o app já aberto como app instalado → nada aparece.
- [ ] Fazer o botão e o passo a passo.

### Tarefa 4: diário, fotos, pacote da HostGator, git e publicar
- [ ] Rodar de novo os testes antigos.
- [ ] `DIARIO.md` com o JavaScript explicado linha por linha.
- [ ] Fotos da página no celular para os esboços.
- [ ] Gerar de novo o `souin-para-hostgator.zip` (com os arquivos novos).
- [ ] Commit, push e `vercel deploy --prod`.
