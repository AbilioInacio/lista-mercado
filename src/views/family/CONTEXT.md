# CONTEXT — src/views/family/

## Objetivo

Telas da família: membros, código de convite, renomeação e entrada em outra família por código.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `index.ejs` | Nome editável, código de convite com rotação e lista de membros |
| `entrar.ejs` | Entrar em outra família por código, com aviso e confirmação de descarte |

## Convenções

- `index.ejs` mostra o código em destaque e um form para rotacioná-lo (com `data-confirm`).
- `entrar.ejs` avisa que a família atual será deixada e pede confirmação quando houver itens.
- Todo POST inclui `_csrf`; erros preservam o código digitado.
- Botões repetidos/rotinas destrutivas usam `aria-label` e confirmação.

## Depende de / é usado por

- Renderizadas por `src/routes/family.routes.js`.
- Recebem `family`, `members`, `errors`, `values` e `csrfToken`.

## Armadilhas

- A troca de família só é permitida quando o usuário é o único membro ou após confirmação com itens.
- O código não usa caracteres ambíguos (`I`, `O`, `0`, `1`); não gerar em outro formato.
