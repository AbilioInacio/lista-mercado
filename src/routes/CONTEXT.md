# CONTEXT — src/routes/

## Objetivo

Camada HTTP: define rotas, lê entrada, valida o mínimo, chama um service e responde com render EJS ou redirect + flash. Não contém SQL nem regra de negócio.

## O que cada arquivo faz

| Arquivo | Rotas |
| --- | --- |
| `health.routes.js` | `GET /health` — checa o banco e responde `200`/`503` |
| `auth.routes.js` (M1) | `GET/POST /registro`, `GET/POST /login`, `POST /logout` |
| `family.routes.js` (M1) | `GET /familia`, `GET/POST /familia/entrar`, `POST /familia/codigo` (rotacionar) |
| `items.routes.js` (M2) | `GET /`, `POST /itens`, `GET/POST /itens/:id/editar`, `POST /itens/:id/remover`, `POST /itens/:id/reativar`, `GET /itens/:id/precos` |
| `purchases.routes.js` (M3) | `GET /compras/nova`, `POST /compras`, `GET /compras/:id`, `POST /compras/:id/itens/:itemId`, `POST /compras/:id/finalizar` |
| `history.routes.js` (M4) | `GET /historico`, `GET /historico/:id` |
| `categories.routes.js` (M2) | `GET/POST /categorias`, `POST /categorias/:id/editar`, `POST /categorias/:id/remover` |

> `GET /` hoje é definido em `app.js` e renderiza `em-breve.ejs`; no M2 passa para `items.routes.js`.

## Padrão de handler

```js
router.post('/itens', requireAuth, async (req, res, next) => {
  try {
    await itemService.create(req.user, req.body)
    req.flash('success', 'Item adicionado.')
    res.redirect('/')
  } catch (err) {
    next(err)
  }
})
```

- Entrada vem de `req.body`/`req.params`; o service valida de verdade.
- Após POST bem-sucedido: `redirect` (Post/Redirect/Get), nunca renderizar direto.
- Erros vão para `middleware/error.js`.
- Rotas privadas usam `requireAuth`; rotas de auth não usam.

## Depende de / é usado por

- Depende de `services/`, `middleware/` e `views/`.
- Usado por `app.js`, que monta os routers.

## Armadilhas

- Esquecer `requireAuth` numa rota privada.
- Passar `req.params.id` direto ao banco antes de validar UUID.
- Renderizar após POST (quebra refresh e duplica envio).
