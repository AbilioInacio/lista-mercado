# CONTEXT — src/views/history/

## Objetivo

Histórico de compras finalizadas e o detalhe somente leitura de cada compra.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `index.ejs` | Lista de compras finalizadas: loja, data, autor, contagens, total gasto e link para o detalhe |
| `show.ejs` | Detalhe somente leitura: resumo, itens por categoria, marca/embalagem (`2 × 800 g`), situação, quantidade, total da linha, preço unitário, quem marcou e observações |

## Convenções

- Mais recente primeiro; a compra aberta nunca aparece no histórico.
- Totais somam só itens comprados e são exibidos em BRL.
- Item sem preço mostra “Sem preço registrado”.
- Links para `/itens/:id/precos` e para a compra; navegação com `aria-current` quando aplicável.
- Não há edição nesta tela.

## Depende de / é usado por

- Renderizadas por `src/routes/history.routes.js` e pelo service de histórico.
- Recebem `purchases`/`purchase`, `groups`, `summary` e `csrfToken` conforme a tela.

## Armadilhas

- Compra de outra família, aberta ou inexistente deve resultar em 404.
- Não recalcular total na view; usar o que o service entrega.
