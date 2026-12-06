# CONTEXT — src/views/comparison/

## Objetivo

Tela da calculadora de comparação A × B (`/comparar`): duas fichas (preço, medida por unidade, unidade e quantos) e o resultado calculado no navegador. Nada é persistido e não há POST.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `index.ejs` | Duas fichas lado a lado no desktop, painel de histórico do item, resultado em `aria-live`, selo “Mais barato” e `<noscript>` |

## Convenções

- Recebe `offerA`, `offerB`, `units`, `item`, `summary` e `storePrices`.
- As fichas usam `data-offer="A|B"`; os campos, `data-offer-price`, `data-offer-measure`, `data-offer-unit` e `data-offer-count`.
- O cálculo e o destaque ao vivo são do `public/js/calculator.js`; a view não calcula.
- O cartão vencedor recebe `.is-cheapest` e o selo textual “Mais barato” (não depende só de cor).
- O resultado fica em `[data-calculator-result]` com `aria-live="polite"`; `data-state` reflete `ok`, `tie`, `mixed` ou `incomplete`.
- `item`/`summary`/`storePrices` são só leitura, vindos de `priceService.getItemPrices`.
- Sem JavaScript, as fichas aparecem e o `<noscript>` orienta a ativar o JS.

## Depende de / é usado por

- Renderizada por `src/routes/comparison.routes.js`.
- Pode ser pré-preenchida por `?item=<id>`, pelos links do carrinho (`price`, `quantity`, `unit`) e pela página de preços.
- Usa `partials/head`, `nav`, `flash` e `footer`.

## Armadilhas

- Não voltar a usar `<form method="post">`: o `POST /comparar` foi removido no M11.
- Não mover o cálculo para o servidor nem adicionar persistência sem uma fase específica.
- Misturar bases não destaca ninguém; a mensagem neutra vem do `calculator.js`.
