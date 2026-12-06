# CONTEXT — src/views/items/

## Objetivo

Telas da lista de itens: lista agrupada com filtros e criação inline, edição de item e histórico de preços.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `index.ejs` | Lista pendente agrupada por categoria, bloco “Adicionar item” em tile (`<details>`) com produto/marca/embalagem e preço visto opcional, filtros e estado vazio |
| `form.ejs` | Edição de item/produto com os campos reutilizados de `partials/item-fields.ejs` (sem preço) |
| `prices.ejs` | Histórico unificado: resumo pago/visto, melhor loja, formulário de registro manual, “Comparar marcas e mercados” com filtros/tabela por base, sparkline, registros com origem/embalagem e ações (reativar/comparar) |

## Convenções

- Estados vazios abrem o formulário e mostram uma ação clara.
- Filtros combinam categoria, prioridade e autor por query string; “Limpar filtros” no cabeçalho.
- Todo POST inclui `_csrf`; em erro, o primeiro campo inválido recebe `autofocus`.
- Botões repetidos (Editar/Remover/Preços/Salvar) levam `aria-label` com o nome do item.
- A sparkline vem de `partials/price-sparkline.ejs` (SVG no servidor, sem JS).
- `prices.ejs` recebe `stores`, `priceErrors` e `priceValues` para o formulário de registro; aceita mercado existente (`storeId`) ou novo (`storeName`).
- A comparação recebe `variantSections`, `variantFilters`, `variantBrands`, `variantStores`, `variantCount` e `hasMultipleBases`; a tabela é renderizada no servidor e funciona sem JS.
- Embalagem aparece como `2 × 800 g`; os registros de preço mostram o normalizado por kg/L/m/un (`price.model.normalizedPrice`).

## Depende de / é usado por

- Renderizadas por `src/routes/items.routes.js`.
- Recebem `groups`/`item`, `categories`, `units`, `priorities`, `filters`, `filterQuery`, `errors`, `values`, `stores`, `productSuggestions`, `summary`, `priceErrors`/`priceValues` e `csrfToken`.

## Armadilhas

- O formulário inline usa `<details>`; a rota reabre com `openForm` em erro.
- Não fazer cálculo de preço/total na view; usar o que o service entrega.
- `prices.ejs` só é acessível para item da própria família (404 caso contrário).
