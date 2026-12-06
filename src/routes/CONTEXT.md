# CONTEXT — src/routes/

## Objetivo

Camada HTTP: define rotas, lê entrada, valida o mínimo, chama um service e responde com render EJS ou redirect + flash. Não contém SQL nem regra de negócio.

## O que cada arquivo faz

| Arquivo | Rotas |
| --- | --- |
| `health.routes.js` | `GET /health` — checa o banco e responde `200`/`503` |
| `auth.routes.js` | `GET/POST /registro`, `GET/POST /login`, `POST /logout` (com rate-limit e regeneração de sessão) |
| `family.routes.js` | `GET /familia`, `POST /familia/renomear`, `POST /familia/codigo`, `GET/POST /familia/entrar` |
| `items.routes.js` (M2) | `GET /`, CRUD de itens e `GET /itens/:id/precos` |
| `purchases.routes.js` (M3) | iniciar, checklist e finalizar compra |
| `history.routes.js` (M4) | compras finalizadas e detalhe |
| `categories.routes.js` (M2) | CRUD de categorias |

> `GET /` está em `app.js`: redireciona para `/familia` (logado) ou `/login`.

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

## Depende de / é usado por

- Depende de: `services/`, `middleware/` e `views/`.
- Usado por: `app.js`, que monta os routers.

## Armadilhas

- Esquecer `requireAuth` numa rota privada (em `/familia` há um `router.use` protegendo o prefixo).
- Passar `req.params.id` ao banco antes de validar UUID (a partir do M2).
- Renderizar após POST (quebra refresh e duplica envio).
- O CSRF é global: todo POST precisa do `_csrf` no formulário.
