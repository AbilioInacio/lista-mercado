# CONTEXT — src/public/css/

## Objetivo

Folha de estilo única do app: design system mobile-first com tokens “Mercado da Família”, temas claro/escuro e componentes (topbar, menu, cards, formulários, listas, produto/marca/embalagem, carrinho, preços e calculadora de comparação).

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `app.css` | Todo o CSS do app: tokens em `:root`, tema escuro, layout, componentes, acessibilidade e responsivo (320–1280) |

## Convenções

- Nenhum framework e nenhum arquivo de estilo adicional no MVP.
- Cores só em variáveis; hex apenas em `:root`. Componentes usam `--color-*`.
- Tema escuro só redefine tokens em `[data-theme="dark"]` (e `auto` via `prefers-color-scheme`).
- Classes em `kebab-case`; breakpoints em 480/640/900/1024.
- Alvos de toque ≥ 44 px, foco visível com `:focus-visible` e fontes de campo ≥ 16 px.
- Sem CSS inline nas views.

## Depende de / é usado por

- Referenciado por `src/views/partials/head.ejs` com `?v=` para invalidar cache.
- Segue os tokens documentados em `skills/frontend-mobile-first/references/palette.md`.

## Armadilhas

- Ao mudar o CSS, atualizar o `?v=` no `head.ejs`; em produção o cache é de 1h.
- Não remover `:focus-visible` sem substituto equivalente.
- Testar 320 px: nenhum elemento pode causar overflow horizontal.
- As classes `check-field`, `package-fields`, `item-price-optional`, `price-form-row`, `product-suggestions`, `brand-text`, `cart-brand/cart-package`, `price-normalized` e `source-badge` pertencem ao M12 (produto, marca, embalagem, autocomplete e preço manual).
- As classes `product-comparison`, `variant-section`, `comparison-best-line` e `comparison-table` pertencem ao M13; a tabela tem largura mínima e rola dentro de `.comparison-table-wrap`.
