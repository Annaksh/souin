# Página de apresentação e app separados: desenho

Data: 17/12/2026

## Para que serve
Ter **dois links**: um para **conhecer** o Souin (quem achou na internet ou quem avalia a entrega) e outro para **usar** o app. No futuro, o app pode ser **instalado** no celular e abrir sozinho, como um aplicativo.

## Forma escolhida
- **A) (a escolhida)** Um site só, com duas portas:
  - `souin.vercel.app` → a página de apresentação (`index.html`)
  - `souin.vercel.app/app.html` → o app
  Funciona igual na HostGator (um envio só). A página continua mostrando o app de verdade no carrossel, e o PDF do QR Code continua no mesmo site.
- B) Dois sites separados (ex.: `app-souin.vercel.app`). Descartada por agora: dois projetos para publicar a cada mudança, subdomínio na HostGator e arquivos copiados em dois lugares. Dá para separar depois sem refazer nada.

## O que muda
### Página de apresentação (`index.html`)
- **Sai o pulo automático** para o app no celular: a página aparece **no computador e no celular**.
- **"Abrir o app"** leva para `app.html`.
- **"Instalar o Souin"**: aparece onde o navegador deixa instalar com um toque (Android/Chrome, computador). Instalar coloca o ícone do Souin na tela inicial, e ele abre **direto no app**.
- **iPhone:** o iPhone não deixa instalar com um toque. Aparece um passo a passo curto: Compartilhar → "Adicionar à Tela de Início".
- **O carrossel** mostra telas que existem hoje: Seu nome, Início, Conversa e **Mapa** (sai a tela "Resultado", que não existe mais).

### O app (`app.html`)
- Continua abrindo **direto no app**, sem passar pela página.
- Vira **instalável** (PWA): um arquivo `manifest.webmanifest` (nome Souin, cor do tema, ícone, abre em `app.html`, em tela cheia) e um `sw.js` (o "ajudante" que deixa o app abrir mais rápido e mesmo com internet fraca).
- Instalado, abre em **tela cheia**, sem a barra do navegador.

## Regras
- O app **nunca** pode ficar preso numa versão velha depois de uma mudança: o `sw.js` busca a versão nova na internet primeiro e só usa a guardada se estiver sem internet.
- Ícones em PNG (192 e 512 px), feitos a partir do `img/icone.svg`, porque o Android pede esses tamanhos para instalar.

## Fora do escopo
- Dois sites ou domínios separados.
- Publicar em lojas (Play Store, App Store).
- Funcionar 100% sem internet (o mapa e as fontes vêm da internet).

## Decisões deixadas para quem constrói
- Os textos do botão de instalar e do passo a passo do iPhone.
- O nome da versão guardada pelo `sw.js`.
