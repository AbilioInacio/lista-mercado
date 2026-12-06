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
| `item-fields.ejs` | Campos de item: nome, categoria, prioridade, quantidade + unidade e observação |
| `item-card.ejs` | Item na lista: nome, prioridade, quantidade, autor, observação, preços, editar e remover |
| `price-sparkline.ejs` | Sparkline SVG do preço unitário (sem JS): linha, pontos pagos/vistos, `role="img"` e legenda |
| `purchase-item.ejs` | Item do checklist antigo: situação, quantidade, preço, observação e salvar |
| `cart-item.ejs` | Item compacto do carrinho: `<details>/<summary>`, selo, chips, ✓, setinhas, unidade, preço, total e links |

## Convenções

- Escapar sempre com `<%= %>`; `<%- %>` só para includes.
- Todo POST inclui `_csrf`.
- Dados opcionais via `locals.x` para não quebrar o render.
- `head.ejs` e `footer.ejs` carregam CSS/JS com `?v=` para invalidar cache.
- `item-fields.ejs` recebe `values`, `categories`, `units`, `priorities` e `errors`; não busca dados.
- `cart-item.ejs` usa nomes de campo com o `itemId` no final (`bought_<id>`, `quantity_<id>`, etc.).
- O JS deve encontrar contratos estáveis (`data-*`, IDs como `#cart-leave-dialog`).

## Depende de / é usado por

- Usados por todas as views; dependem de `res.locals` (`currentUser`, `flash`, `csrfToken`, `currentPath`).
- `nav.ejs` depende do CSRF definido antes de qualquer render de erro.

## Armadilhas

- Não usar `<%- %>` com entrada do usuário (XSS).
- Não aninhar forms (categorias e carrinho têm forms separados).
- Variável inexistente em `<%= %>` quebra a página.
