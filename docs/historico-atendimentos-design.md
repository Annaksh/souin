# Histórico de atendimentos: desenho

Data: 16/12/2026

## Para que serve
A pessoa pode **mostrar ao profissional os atendimentos anteriores** e **acompanhar** a própria saúde. Cada resumo que ela leva à UBS, à UPA ou ao hospital fica guardado no app.

## O que a pessoa vê
- Na **Minha ficha**, ficam três ações: **Salvar ficha**, **Apagar ficha** e **Ver histórico de atendimentos**.
- A tela **Histórico de atendimentos** mostra uma lista, com o mais recente primeiro. Cada item mostra **só a data e a unidade** (ex.: "16/12/2026 · UBS Vila Nova"). Quando a indicação foi "cuidar em casa" e não há unidade, o item mostra o lugar indicado.
- Ao tocar num item, abre a **mesma tela de Resumo** do dia: cor do lugar, unidade, motivo, **QR Code**, o que a pessoa sentia, e os botões **Compartilhar PDF** e **Baixar PDF**.
- Sem nenhum atendimento, a tela diz que ainda não há atendimentos e leva para a ficha.
- Botão **Apagar histórico**, que pede confirmação antes de apagar.

## Regras
- **Atualiza, não duplica:** se a pessoa editar a ficha e salvar de novo **no mesmo atendimento**, o item do histórico é atualizado.
- **Atendimento novo** só quando começa uma **ficha nova**, ou seja, quando a ficha volta a ficar em branco: ao abrir o app, ao voltar pelo "voltar" do navegador ou ao tocar em "Apagar ficha".
- O histórico fica guardado **só neste celular** (`localStorage`), sem servidor e sem login. A ficha continua começando em branco.
- Um atendimento aberto pelo histórico mostra exatamente os dados daquele dia. Não aparece "Editar minha ficha" (a ficha de agora é outra), nem o aviso de "ficha vazia".

## Formas consideradas
- **A) Reabrir a tela de Resumo com os dados guardados (a escolhida).** O app guarda o pacote de dados de cada resumo (data, lugar, itens, anamnese), o mesmo que já gera o QR Code e o PDF. Funciona sem internet e fica igual ao do dia.
- **B) Abrir direto a página do PDF.** Mais simples, mas sai do app, precisa de internet e não mostra o QR Code grande na tela.

## Fora do escopo
- Login, servidor ou sincronizar entre celulares.
- Apagar um atendimento por vez (pode virar ideia futura).

## Decisões deixadas para quem constrói
- O nome da chave no `localStorage` e o formato de cada item (sugestão: `{ id, dados }`).
- Onde fica o botão de voltar da tela de Resumo quando ela vem do histórico (sugestão: volta ao histórico).
