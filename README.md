# SOUIN

App web que ajuda a pessoa a descobrir **onde buscar atendimento**: em casa, na UBS, na UPA ou na emergência (192). O objetivo é diminuir a superlotação das unidades de saúde. Tem também um caminho de **saúde mental**, que orienta sobre a UBS, o CAPS e o CVV (188).

Projeto feito para o **Hackathon Tech Girls #1, tema Saúde Pública**.

**Usar o app:** https://souin.vercel.app

## Como funciona
1. A pessoa conversa com a **Annie**, a assistente do app, tocando nas respostas ou falando. Se preferir, preenche a ficha direto.
2. O app indica o lugar certo e explica o motivo. Com algum sinal de alerta, manda ligar para o **192** na hora.
3. Sai um resumo em **PDF com QR Code**, para mostrar na recepção sem repetir tudo.

A Annie segue um **roteiro de perguntas com regras fixas**, escrito em JavaScript. Com crianças de menos de 2 anos e pessoas com 60 anos ou mais, o app é mais cuidadoso: mesmo com queixa leve, indica a UBS em vez de ficar em casa.

> Este app orienta, mas **não substitui um profissional de saúde**. As unidades, o mapa e os exemplos são fictícios. **Ao testar, use só dados inventados**: nada de nome, CPF ou informação de saúde real.

## Onde ficam os dados
- **Nada fica guardado em servidor.** O app não tem servidor nem banco de dados.
- A **ficha** começa em branco e volta a ficar em branco depois de gerada.
- O **QR Code** leva os dados só **dentro do próprio link**, e o **PDF é montado no celular de quem lê** o código.
- As fichas geradas ficam no **histórico de atendimentos**, guardado **só no aparelho da pessoa**, seja celular ou computador, dentro do próprio navegador (`localStorage`). Dá para apagar tudo no botão "Apagar histórico".

## Tecnologias
HTML, CSS e JavaScript puros, sem framework e sem servidor próprio. O site está publicado na Vercel.

- **Instalável (PWA):** dá para colocar na tela inicial do celular, e o app abre até sem internet.
- **Voz:** a Annie lê em voz alta e, por voz, entende "sim" e "não"; nas outras perguntas, a pessoa toca na resposta. Usa os recursos do próprio navegador.
- **Bibliotecas prontas** (na pasta `js/vendor`): [jsPDF](https://github.com/parallax/jsPDF), para montar o PDF, e QR Code Generator, de Kazuhiko Arase, para desenhar o QR Code.
- **Fonte:** DM Sans, do Google Fonts.

## Rodar no computador
Abra o `index.html` no navegador, ou rode na pasta:
```
python -m http.server 8000
```
e acesse http://localhost:8000.
