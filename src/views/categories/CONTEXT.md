# CONTEXT — src/views/categories/

## Objetivo

Tela de categorias da família: criação inline, renomeação e remoção, com estado vazio que já abre o formulário.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `index.ejs` | Lista de categorias com criar inline (`<details>` aberto quando vazio), renomear e remover por linha |

## Convenções

- Cada linha tem um form de renomear e outro de remover; **não aninhar** forms.
- Grid `minmax(0,1fr) auto` para não estourar a largura no mobile.
- Remoção usa `data-confirm` (funciona sem JS? o form continua válido).
- Botões repetidos levam `aria-label` com o nome da categoria.
- Estado vazio mostra texto explicativo e o formulário aberto.

## Depende de / é usado por

- Renderizada por `src/routes/categories.routes.js`.
- Recebe `categories`, `errors`, `values`, `openForm` e `csrfToken`.

## Armadilhas

- Remover categoria não apaga itens: eles ficam “Sem categoria” (`ON DELETE SET NULL`).
- O nome é único por família (case-insensitive); o erro vem do service.
