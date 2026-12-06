# CONTEXT — src/views/items/

## Objetivo

Telas da lista de itens: lista agrupada com filtros e criação inline, edição de item e histórico de preços.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `index.ejs` | Lista pendente agrupada por categoria, bloco “Adicionar item” em tile (`<details>`), filtros e estado vazio |
| `form.ejs` | Edição de item com os campos reutilizados de `partials/item-fields.ejs` |
| `prices.ejs` | Histórico de preço: resumo pago/visto, melhor loja, “Comparar mercados”, sparkline, registros e ações (reativar/comparar) |

## Convenções

- Estados vazios abrem o formulário e mostram uma ação clara.
- Filtros combinam categoria, prioridade e autor por query string; “Limpar filtros” no cabeçalho.
- Todo POST inclui `_csrf`; em erro, o primeiro campo inválido recebe `autofocus`.
- Botões repetidos (Editar/Remover/Preços/Salvar) levam `aria-label` com o nome do item.
- A sparkline vem de `partials/price-sparkline.ejs` (SVG no servidor, sem JS).

## Depende de / é usado por

- Renderizadas por `src/routes/items.routes.js`.
- Recebem `groups`/`item`, `categories`, `units`, `priorities`, `filters`, `filterQuery`, `errors`, `values`, `summary` e `csrfToken`.

## Armadilhas

- O formulário inline usa `<details>`; a rota reabre com `openForm` em erro.
- Não fazer cálculo de preço/total na view; usar o que o service entrega.
- `prices.ejs` só é acessível para item da própria família (404 caso contrário).
