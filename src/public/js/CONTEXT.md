# CONTEXT — src/public/js/

## Objetivo

JavaScript de interface, progressivo e sem dependências: confirmações, menu mobile, totais do carrinho, setinhas, chips, guarda de saída, comparador e registro do service worker.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `app.js` | `data-confirm`; menu mobile (fecha fora/Esc, `aria-label`); totais ao vivo do carrinho; setinhas de quantidade; chips que abrem/focam; ✓ sem fechar o item; diálogo de saída + `beforeunload`; revelar/remover ofertas do comparador; registro do service worker |

## Convenções

- Melhoria progressiva: tudo funciona sem JS; o script só adiciona conforto.
- Sem bibliotecas e sem `eval`; o CSP não permite script inline.
- Dinheiro é calculado em centavos inteiros e formatado com `Intl.NumberFormat('pt-BR')`.
- Contratos de DOM via `data-*` e IDs estáveis; o JS não depende de texto de rótulo.
- Checar a existência dos elementos antes de ligar comportamentos (páginas diferentes).

## Depende de / é usado por

- Carregado com `defer` por `src/views/partials/footer.ejs`.
- Depende dos atributos/IDs definidos nas views e partials do carrinho e do comparador.

## Armadilhas

- `beforeunload` só deve disparar com alteração real; senão atrapalha a navegação.
- O ✓ usa `formaction` e precisa de `stopPropagation` para não abrir/fechar o `<details>`.
- Ao mudar o JS, atualizar o `?v=` no `footer.ejs` para invalidar o cache.
