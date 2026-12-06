# CONTEXT — src/middleware/

## Objetivo

Middlewares Express transversais: autenticação, dados para as views, proteção CSRF, rate-limit e tratamento central de erros.

## O que cada arquivo faz

| Arquivo | Responsabilidade |
| --- | --- |
| `error.js` | `notFound` (renderiza 404) e `errorHandler` (500, com log e mensagem oculta em produção) |
| `auth.js` (M1) | `requireAuth`, `requireFamily`, `redirectIfAuth` |
| `locals.js` (M1) | Expõe `res.locals.user`, `family`, `flash`, `path` |
| `flash.js` (M1) | Flash em sessão: `req.flash(type, msg)` |
| `csrf.js` (M1) | Gera e valida token CSRF por sessão; expõe `res.locals.csrfToken` |
| `rate-limit.js` (M1) | Limite de tentativas em `/login` e `/registro` |

## Ordem de registro em `app.js`

```
helmet → express.urlencoded → express.static → sessão → locals → csrf → rotas → notFound → errorHandler
```

`errorHandler` é sempre o último.

## Regras

- Nenhum middleware contém regra de negócio de item/compra.
- `auth.js` carrega o usuário da sessão uma vez por requisição.
- Não expor `password_hash` em `res.locals.user`.

## Depende de / é usado por

- Depende de `models/` (formatar usuário) e, pontualmente, `services/`.
- Usado por `app.js` (globais) e `routes/` (por rota).

## Armadilhas

- A ordem importa: sessão precisa vir antes de `locals` e `csrf`; `errorHandler` depois de tudo.
- Em produção, `secure: true` no cookie exige HTTPS.
- `notFound` precisa vir depois de todas as rotas e antes do `errorHandler`.
