# CONTEXT — src/views/partials/

## Objetivo

Pedaços de EJS reutilizados por todas as páginas: layout, navegação, mensagens, campos e componentes de item/carrinho/preço.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `head.ejs` | `<!doctype>`, `data-theme`, metas, theme-color, manifest, favicon, apple-touch-icon, título, CSS e `<body>` com skip link |
| `nav.ejs` | Topbar com marca; menu hambúrguer no mobile (links + tema + Sair) e links inline + Sair no desktop |
| `flash.ejs` | Mensagens de sucesso/erro da sessão |
| `theme-switcher.ejs` | Formulário Auto/Claro/Escuro reutilizado no menu (mobile) e no rodapé (desktop) |
| `footer.ejs` | Rodapé, seletor de tema no desktop e script `/js/app.js` com `defer` |
| `item-fields.ejs` | Campos de item/produto: produto com `<datalist>`, marca, “é embalagem” + conteúdo, categoria, prioridade, quantidade + unidade, observação e bloco opcional de preço visto/mercado |
| `item-card.ejs` | Item na lista: produto, marca, embalagem (`2 × 800 g`), prioridade, autor, observação, preços, editar e remover |
| `price-sparkline.ejs` | Sparkline SVG do preço unitário (sem JS): linha, pontos pagos/vistos, `role="img"` e legenda |
| `purchase-item.ejs` | Item do checklist antigo: situação, quantidade, preço, observação e salvar |
| `cart-item.ejs` | Item compacto do carrinho: `<details>/<summary>`, marca/embalagem, selo, chips, ✓, setinhas, unidade, preço, total e links |

## Convenções

- Escapar sempre com `<%= %>`; `<%- %>` só para includes.
- Todo POST inclui `_csrf`.
- Dados opcionais via `locals.x` para não quebrar o render.
- `head.ejs` e `footer.ejs` carregam CSS/JS com `?v=` para invalidar cache.
- `item-fields.ejs` recebe `values`, `categories`, `units`, `priorities`, `errors`, `stores`, `productSuggestions` e `showPrice`; não busca dados.
- O campo principal é `productName`; `name` continua aceito pelo model por compatibilidade.
- O bloco de preço do `item-fields` só aparece com `showPrice: true` (lista); o carrinho usa o preço próprio do lote.
- Contratos do autocomplete/revelação: `data-product-input`, `data-product-suggestions`, `data-brand-input`, `data-is-package`, `data-package-fields`, `data-price-input` e `data-price-market`.
- O link “Comparar” do `cart-item` usa o conteúdo da embalagem como medida e a quantidade como multiplicador (`quantity=800&unit=g&count=2`); sem embalagem, usa a quantidade/unidade da compra.
- `cart-item.ejs` usa nomes de campo com o `itemId` no final (`bought_<id>`, `quantity_<id>`, etc.).
- O JS deve encontrar contratos estáveis (`data-*`, IDs como `#cart-leave-dialog`).

## Depende de / é usado por

- Usados por todas as views; dependem de `res.locals` (`currentUser`, `flash`, `csrfToken`, `currentPath`).
- `nav.ejs` depende do CSRF definido antes de qualquer render de erro.

## Armadilhas

- Não usar `<%- %>` com entrada do usuário (XSS).
- Não aninhar forms (categorias e carrinho têm forms separados).
- Variável inexistente em `<%= %>` quebra a página.
