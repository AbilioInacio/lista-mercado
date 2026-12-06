# CONTEXT — src/

## Objetivo

Código da aplicação Express + EJS. Aqui vive o monólito renderizado no servidor.

## O que cada arquivo/pasta faz

| Caminho | Papel |
| --- | --- |
| `app.js` | Cria o Express, registra `helmet`, parser, estáticos, `/health` antes da sessão, sessão, auth, flash, locals, CSRF, rotas e erro. A CSP desliga `upgrade-insecure-requests` em desenvolvimento para permitir acesso por IP na LAN (`http://192.168.x.x:3001`); em produção o directive é mantido |
| `server.js` | Bootstrap: valida conexão, roda migrations se `RUN_MIGRATIONS=true`, sobe o servidor e trata SIGINT/SIGTERM |
| `config/` | `env.js`: leitura e validação de variáveis de ambiente |
| `db/` | Pool Postgres, runner de migrations, schema e seed de categorias |
| `models/` | Entidades de domínio em JS puro + validação e constantes |
| `repositories/` | Único lugar com SQL (`users`, `families`, `categories`, `items`, `purchases`, `purchase_items`) |
| `services/` | Regras de negócio (`auth`, `family`, `category`, `item`, `purchase`/carrinho, `history`, `price`) |
| `routes/` | HTTP: `health`, `items`, `categories`, `purchases`/carrinho, `comparison`, `history`, `theme`, `auth`, `family` |
| `middleware/` | Sessão, auth, flash, locals, CSRF, rate-limit e erro |
| `views/` | EJS: partials, auth, family, items, categories, purchases, history e páginas de erro |
| `public/` | CSS e JS de interface; futuramente manifest/ícones do PWA |

## Fluxo de uma requisição

```
server.js → app.js → session → loadUser → flash → locals → csrf
          → routes/*.js → services/*.js
          → models/*.js (validação) → repositories/*.js (SQL) → Postgres
          → views/*.ejs (render) ou redirect + flash
```

## Responsabilidades

- Manter a separação de camadas do `AGENTS.md`: rota não tem SQL, service não conhece `req`/`res`, model não conhece banco.
- Nenhuma consulta sem filtro por `family_id` (exceto login/registro e `/health`).

## Depende de / é usado por

- Depende do Postgres (via `db/`) e das variáveis de `config/`.
- Ponto de entrada do processo: `src/server.js`.

## Armadilhas

- Não criar lógica de negócio em `routes/`.
- Não importar `pg` fora de `db/` e `repositories/`.
- `views/` nunca recebe objeto cru do banco sem passar pelo model.
- `/health` fica antes da sessão de propósito: não deve criar cookie nem linha em `session`.
- A CSP é `'self'` + `upgrade-insecure-requests` **apenas em produção**. Se voltar a ativar o directive em dev, o navegador reescreve `/css` e `/js` para `https` e o app aparece sem estilo por IP na LAN (localhost escapa porque é origem confiável).
- Mudou dependência? Rebuild com `docker compose up --build -d -V` (o volume anônimo de `node_modules` é reaproveitado sem `-V`).
