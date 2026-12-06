# CONTEXT — src/views/purchases/

## Objetivo

Telas do modo mercado: início do carrinho, carrinho compacto (compra aberta) e o checklist antigo mantido como referência.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `start.ejs` | “Meu carrinho”: loja opcional com padrão “Mercado”; sem itens pendentes mostra aviso e ação para adicionar |
| `cart.ejs` | Carrinho compacto: loja editável, “Adicionar produto” com produto/marca/embalagem, filtros retráteis, lista, salvar/finalizar em lote, cancelar, rodapé fixo e diálogo de saída |
| `show.ejs` | Checklist antigo (M3), mantido para referência; não é mais renderizado pelas rotas |

## Convenções

- Recebe `groups`, `summary`, `filters`, `filterQuery`, `itemErrors`, `itemOverrides`, `storeErrors`, `addItemErrors`, `addItemValues` e `productSuggestions`; a view não agrupa nem calcula total.
- O formulário de produto usa `item-fields.ejs` com `showPrice: false`; o preço unitário do carrinho é campo próprio.
- Filtros em `<details class="cart-filters">`, abertos só quando há filtro ativo.
- O bloco “Adicionar produto” fica **fora** do form em lote (não aninhar forms) e reutiliza `item-fields.ejs`.
- O ✓ usa `formaction` para `/carrinho/:id/pegar/:itemId`.
- O diálogo `#cart-leave-dialog` é nativo (`<dialog>`) com `data-leave-save`, `data-leave-discard` e `data-leave-cancel`.
- Rodapé fixo no mobile (com `padding-bottom` no container) e estático no desktop.

## Depende de / é usado por

- Renderizadas por `src/routes/purchases.routes.js` e pelo service de compra.
- Usam `partials/head`, `nav`, `flash`, `footer`, `ItemFields` e `cart-item`.
- Interagem com `src/public/js/app.js` (totais, stepper, chips, guarda de saída).

## Armadilhas

- `/compras/nova` e `/compras/:id` redirecionam para `/carrinho`; não duplicar fluxo.
- `<details>` fechado não impede o lote: os campos usam `itemId` no nome e são enviados mesmo fechados.
- Sem JS, os chips e o ✓ precisam continuar funcionando como links/submit normais.
