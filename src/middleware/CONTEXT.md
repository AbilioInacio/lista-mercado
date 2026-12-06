# CONTEXT — src/middleware/

## Objetivo

Middlewares Express transversais: sessão, autenticação, dados para as views, flash, CSRF, rate-limit e tratamento central de erros.

## O que cada arquivo faz

| Arquivo | Responsabilidade |
| --- | --- |
| `session.js` | Configura `express-session` + `connect-pg-simple` (tabela `session`), cookie `sid` de 30 dias com `rolling`, e `regenerateSession(req)` anti-fixation |
| `auth.js` | `loadUser` (carrega `req.user` sem senha), `requireAuth`, `requireFamily`, `redirectIfAuth` |
| `flash.js` | `req.flash(type, message)` e `res.locals.flash`; mensagens são lidas e removidas na requisição seguinte |
| `locals.js` | Expõe `currentUser`, `currentPath`, `theme` (auto/light/dark) e `themeReturnTo` para todas as views |
| `csrf.js` | Token por sessão; define `res.locals.csrfToken` **antes** da validação e responde 403 sem token em métodos não seguros, com mensagem explicativa |
| `rate-limit.js` | Limite em memória por chave (IP + sufixo): `buildKey`, `isBlocked`, `registerHit`, `clear` |
| `error.js` | `notFound` (404 com caminho) e `errorHandler` (403/404/409/429/500) com `path` e `message` (mensagem omitida em 5xx de produção), log apenas de 5xx |

## Ordem de registro em `app.js`

```
helmet → urlencoded → static → health
  → session → loadUser → flash → locals → csrf → rotas → notFound → errorHandler
```

`errorHandler` é sempre o último. O `/health` fica **antes** da sessão para não criar cookie/registro a cada probe.

## Regras

- Nenhum middleware contém regra de negócio de item/compra.
- `loadUser` faz uma query por requisição autenticada (aceitável no MVP).
- `password_hash` nunca vai para `res.locals`.
- Rate-limit é em memória: zera ao reiniciar e não compartilha entre réplicas.

## Depende de / é usado por

- Depende de `models/`, `repositories/` e `config/env.js`.
- Usado por `app.js` (globais) e `routes/` (`requireAuth`).

## Armadilhas

- A ordem importa: sessão antes de `locals`/`csrf`; `errorHandler` depois de tudo.
- Em produção, `secure: true` exige HTTPS e `trust proxy` (já configurado em `app.js`).
- `notFound` precisa vir depois de todas as rotas e antes do `errorHandler`.
- O flash é consumido no início da requisição seguinte; por isso o handler do POST deve redirecionar.
- O token CSRF é criado **antes** da checagem para que a própria página 403 (que inclui o nav) consiga renderizar.
- `ConflictError` (409) normalmente é tratado na rota com flash + redirect; só cai no `errorHandler` se escapar, e a view `errors/409` assume.
