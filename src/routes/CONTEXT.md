# CONTEXT — src/routes/

## Objetivo

Camada HTTP: define rotas, lê entrada, valida o mínimo, chama um service e responde com render EJS ou redirect + flash. Não contém SQL nem regra de negócio.

## O que cada arquivo faz

| Arquivo | Rotas |
| --- | --- |
| `health.routes.js` | `GET /health` — checa o banco e responde `200`/`503` |
| `auth.routes.js` | `GET/POST /registro`, `GET/POST /login`, `POST /logout` (com rate-limit e regeneração de sessão) |
| `family.routes.js` | `GET /familia`, `POST /familia/renomear`, `POST /familia/codigo`, `GET/POST /familia/entrar` |
| `items.routes.js` | `GET /` (lista), `GET /itens/sugestoes?q=` (JSON), `POST /itens` (produto/marca/embalagem e preço opcional), `GET/POST /itens/:id/precos` (histórico unificado + registro manual + comparação do produto por filtros), `GET/POST /itens/:id/editar`, `POST /itens/:id/reativar`, `POST /itens/:id/remover` |
| `categories.routes.js` | `GET /categorias`, `POST /categorias`, `POST /categorias/:id/editar`, `POST /categorias/:id/remover` |
| `purchases.routes.js` | `GET/POST /carrinho`, `POST /carrinho/:id/loja`, `POST /carrinho/:id/itens` (novo produto; `atalho=1` = só adicionar), `POST /carrinho/:id/pegar/:itemId` (✓), `POST /carrinho/:id/salvar` (aceita `next` interno), `POST /carrinho/:id/finalizar`, `POST /carrinho/:id/cancelar`; `GET /compras/nova` e `GET /compras/:id` redirecionam para `/carrinho`; `POST /compras/:id/itens/:itemId` fica por compatibilidade com o checklist antigo |
| `comparison.routes.js` | `GET /comparar` — calculadora A × B (opcionalmente pré-preenchida por `?item=` e pelos parâmetros `price`/`quantity`/`unit` do carrinho) e painel do histórico do item; sem POST e sem cálculo no servidor |
| `history.routes.js` | `GET /historico` (compras finalizadas) e `GET /historico/:id` (detalhe; aberta/inexistente/de outra família → 404) |
| `theme.routes.js` | `POST /tema` — grava `auto|light|dark` na sessão e redireciona para um caminho interno seguro (rejeita `//` e `\`) |

> `GET /` era um redirect em `app.js`; desde o M2 é a lista principal, em `items.routes.js`, protegida por `requireFamily`.

## Padrão de handler

```js
router.post('/familia/renomear', async (req, res, next) => {
  try {
    await familyService.renameFamily(req.user, req.body.name)
    req.flash('success', 'Nome da família atualizado.')
    res.redirect('/familia')
  } catch (err) {
    next(err)
  }
})
```

- Entrada vem de `req.body`/`req.params`; o service valida de verdade.
- Após POST bem-sucedido: `redirect` (Post/Redirect/Get), nunca renderizar direto.
- Erros de formulário são capturados na rota e re-renderizados com `errors` e `values`.
- Erros inesperados vão para `middleware/error.js`.
- Rotas de item usam `requireFamily` (redireciona para `/login` ou `/familia`); `/categorias`, `/carrinho` e `/compras` protegem o prefixo com `router.use(..., requireFamily)`; `/comparar` usa o middleware por rota.
- Em erro de validação, a rota precisa recarregar os dados da tela (`getBoard`/`listCategories`/`getCart`) e responder com o status do erro.
- `ConflictError` em compra/carrinho (já aberto/finalizado) vira flash + redirect, nunca página de erro.
- O carrinho re-renderiza erros por item (`err.itemErrors`) e valores digitados (`cartValuesFromBody`), preservando os filtros da query.
- O formulário em lote usa `formaction` para salvar/finalizar sem aninhar forms; cancelar e trocar loja são formulários separados.
- O bloco “Adicionar produto” do carrinho é um form separado (nunca dentro do lote); em erro, re-renderiza com `addItemErrors`/`addItemValues`, e o erro de `unitPrice` vira `price`.
- “Salvar e sair” envia `next` no body; a rota só redireciona se `safeNextPath` aceitar (caminho interno).
- `/comparar` é GET-only: a rota só monta `offerA`/`offerB`, `item`, `summary`, `storePrices` e `units`; o cálculo e o destaque do mais barato ficam em `public/js/calculator.js`. `POST /comparar` cai no 404.
- O prefill de `/comparar` aceita `price`, `quantity` (medida), `unit` e `count` (multiplicador). Com item de embalagem, o último preço vira `quantity=packageQuantity`, `unit=packageUnit` e `count=quantidade de embalagens`.
- `/itens/sugestoes` exige família e devolve JSON com até 8 produtos; é a mesma consulta do `<datalist>`.
- `POST /itens` delega ao `itemService.createItem`, que cria item + observação “visto” atomicamente quando há preço; erro de validação re-renderiza a lista com `values` e reabre o formulário.
- `POST /itens/:id/precos` registra observação vista/paga e redireciona para a própria página; erro re-renderiza com `priceErrors` e `priceValues`.
- `GET /itens/:id/precos` passa `req.query` ao `priceService`: `marca`, `mercado`, `tipo`, `periodo` e `ordem`; valores inválidos são ignorados e a página continua 200.

## Depende de / é usado por

- Depende de: `services/`, `middleware/` e `views/`.
- Usado por: `app.js`, que monta os routers.

## Armadilhas

- Esquecer `requireAuth`/`requireFamily` numa rota privada.
- Passar `req.params.id` ao banco antes de validar UUID (a partir do M2).
- Renderizar após POST (quebra refresh e duplica envio).
- O CSRF é global: todo POST precisa do `_csrf` no formulário.
- Reaproveitar a rota `GET /` como redirect: ela agora renderiza a lista.
