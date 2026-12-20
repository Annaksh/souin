# SOUIN

App web que ajuda a pessoa a descobrir **onde buscar atendimento**: em casa, na UBS, na UPA ou na emergência (192). O objetivo é diminuir a superlotação das unidades de saúde. Tem também um caminho de **saúde mental**, com CAPS, CVV (188) e um exercício de respiração.

Projeto feito para o **Hackathon Tech Girls #1, tema Saúde Pública**.

## Como funciona
1. A pessoa responde perguntas simples (o que sente, para quem é, há quanto tempo).
2. O app mostra o lugar indicado, o que levar e quando procurar ajuda mais urgente.
3. Bebês, gestantes e pessoas com 60 anos ou mais recebem uma orientação mais cuidadosa.

> Este app orienta, mas **não substitui um profissional de saúde**. As unidades, o mapa e os exemplos são fictícios. **Ao testar, use só dados inventados**: nada de nome, CPF ou informação de saúde real.

## Onde ficam os dados
- **Nada fica guardado em servidor.** O app não tem servidor nem banco de dados.
- A **ficha** começa em branco para cada pessoa e não fica guardada.
- O **QR Code** leva os dados só **dentro do próprio link**, e o **PDF é montado no celular de quem lê** o código.
- O **histórico de atendimentos** fica guardado **só no celular da pessoa** (`localStorage`) e pode ser apagado no botão "Apagar histórico".

## Tecnologias
HTML, CSS e JavaScript puros, sem bibliotecas e sem servidor. Funciona em qualquer hospedagem.

## Rodar no computador
Abra o `index.html` no navegador, ou rode na pasta:
```
python -m http.server 8000
```
e acesse http://localhost:8000.
