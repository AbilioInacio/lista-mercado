# CONTEXT — src/views/comparison/

## Objetivo

Tela do comparador de ofertas (`/comparar`): duas a seis linhas de oferta e o resultado em tabela, com custo por kg/L/un e melhor oferta. Cálculo sempre no servidor; nada é persistido.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `index.ejs` | Formulário de ofertas (linhas 5 e 6 ocultas), erros por linha, contexto do item, melhor loja e tabela de resultado acessível |

## Convenções

- Recebe `rows`, `offerErrors`, `formError`, `result`, `item`, `summary`, `storePrices` e `units`.
- Linhas 5 e 6 começam com `hidden`; o JS revela ao adicionar.
- Resultado é uma `<table>` com `<caption>` e `scope` de coluna/linha; o wrapper rola no mobile.
- A melhor oferta recebe a classe `comparison-best` e é descrita em texto (não só cor).
- O formulário preserva valores em caso de erro de validação.

## Depende de / é usado por

- Renderizada por `src/routes/comparison.routes.js` e pelo model/service de comparação.
- Pode ser pré-preenchida por `?item=<id>` (lista/preços) e pelo link do carrinho.
- Usa `partials/head`, `nav`, `flash` e `footer`.

## Armadilhas

- O JS só revela/esconde linhas; não mover o cálculo para o cliente.
- Menos de duas ofertas ou mistura de massa/volume retorna 400 com valores preservados.
- Não adicionar persistência sem uma fase específica.
