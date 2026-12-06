# CONTEXT — src/config/

## Objetivo

Leitura e validação de variáveis de ambiente. `env.js` é o único ponto do app que lê `process.env`. O arquivo `.env` fica na raiz do repositório.

## O que cada arquivo faz

| Arquivo | Responsabilidade |
| --- | --- |
| `env.js` | Carrega `.env` da raiz via `dotenv`, valida as obrigatórias, aplica defaults e exporta um objeto `env` congelado |

## Variáveis

| Variável | Default | Obrigatória |
| --- | --- | --- |
| `NODE_ENV` | `development` | não |
| `PORT` | `3000` | não |
| `APP_PORT` | — (usada só no compose, host) | não |
| `APP_URL` | `http://localhost:<PORT>` | não |
| `DATABASE_URL` | — | **sim** |
| `SESSION_SECRET` | — | **sim** |
| `BCRYPT_ROUNDS` | `12` | não |
| `RUN_MIGRATIONS` | `false` | não |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | `app` / `app` / `mercado` | só no compose |

## Comportamento

- Falha no boot com mensagem clara se `DATABASE_URL` ou `SESSION_SECRET` estiverem ausentes.
- `RUN_MIGRATIONS` aceita `1/true/yes/on` (case-insensitive).
- Nenhum segredo é logado.

## Depende de / é usado por

- Depende de `dotenv`.
- Usado por `db/pool.js`, `app.js`, `server.js` e, no M1, pela config de sessão.

## Armadilhas

- `.env` nunca é commitado; manter `.env.example` sincronizado.
- `SESSION_SECRET` fraco derruba a segurança da sessão.
- No Docker, `DATABASE_URL` é sobrescrita pelo compose para `db:5432` (host usa `localhost:5434`).
