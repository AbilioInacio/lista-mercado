# CONTEXT — src/public/js/

## Objetivo

JavaScript de interface, progressivo e sem dependências: confirmações, menu mobile, totais do carrinho, setinhas, chips, guarda de saída, calculadora de comparação e registro do service worker.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `app.js` | `data-confirm`; menu mobile (fecha fora/Esc, `aria-label`); totais ao vivo do carrinho; setinhas de quantidade; chips que abrem/focam; ✓ sem fechar o item; diálogo de saída + `beforeunload`; autocomplete de produto (`/itens/sugestoes`) que preenche marca/embalagem/último preço; revelação de embalagem e mercado; registro do service worker |
| `calculator.js` | Calculadora A × B: parse de preço/medida/quantos, normalização por kg/L/m/un, diferença, economia no mesmo tamanho, empate/base mista e destaque ao vivo do cartão mais barato. Módulo puro com guard `module.exports` para o `node:test` |

## Convenções

- Melhoria progressiva: tudo funciona sem JS, **exceto** o cálculo da calculadora (a página mostra `<noscript>`); o script só adiciona conforto.
- Sem bibliotecas e sem `eval`; o CSP não permite script inline.
- Dinheiro é calculado em centavos inteiros e formatado com `Intl.NumberFormat('pt-BR')`.
- `calculator.js` usa milésimos de centavo para não perder precisão e formata só no fim; perto de zero, exibe por 100 unidades-base.
- Contratos de DOM via `data-*` e IDs estáveis; o JS não depende de texto de rótulo.
- Checar a existência dos elementos antes de ligar comportamentos (páginas diferentes).
- O autocomplete usa `data-product-input`/`data-product-suggestions` e só remove o `list` do `<datalist>` depois que o JS roda; sem JS, o datalist do servidor continua funcionando.
- `data-package-fields` e `data-price-market` começam visíveis no HTML; o JS esconde quando o checkbox está desmarcado ou o preço está vazio.

## Depende de / é usado por

- `app.js` é carregado com `defer` por `src/views/partials/footer.ejs`.
- `calculator.js` é carregado com `defer` por `src/views/comparison/index.ejs` e exporta `window.PriceCalculator`.
- Depende dos atributos/IDs definidos nas views e partials do carrinho e da calculadora.

## Armadilhas

- `beforeunload` só deve disparar com alteração real; senão atrapalha a navegação.
- O ✓ usa `formaction` e precisa de `stopPropagation` para não abrir/fechar o `<details>`.
- Ao mudar o JS, atualizar o `?v=` no `footer.ejs` (e na view de comparação, para o `calculator.js`).
- Não reintroduzir cálculo de comparação no servidor: o `POST /comparar` foi removido no M11.
