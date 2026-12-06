# CONTEXT — src/db/

## Objetivo

Infraestrutura de banco: pool de conexões, runner de migrations e a função de seed de categorias. Nenhuma regra de negócio mora aqui.

## O que cada arquivo faz

| Arquivo | Responsabilidade |
| --- | --- |
| `pool.js` | Cria o único `pg.Pool` do processo. Exporta `pool`, `query`, `withTransaction`, `ping` e `close` |
| `migrate.js` | Lê `migrations/*.sql`, aplica as pendentes em transação e registra em `schema_migrations`. Também roda como CLI (`npm run db:migrate`) |
| `migrations/001_init.sql` | 7 tabelas (`families`, `users`, `categories`, `items`, `purchases`, `purchase_items`, `session`), índices, view `item_prices` e índice único parcial `purchases_one_open` |
| `migrations/002_seed_categories.sql` | Função SQL `seed_family_categories(uuid)` com 11 categorias padrão. Idempotente |
| `seed.js` | (a criar no M5) família de demonstração para desenvolvimento |

## Comportamento

- `runMigrations()` é idempotente e chamado no boot quando `RUN_MIGRATIONS=true`.
- Cada migration roda em transação própria; em falha, faz rollback e lança erro com o nome do arquivo.
- `withTransaction(fn)` entrega um `client` que deve ser usado em **todas** as queries do bloco.
- `ping()` executa `SELECT 1` e é usado pelo `/health` e pelo boot.

## Convenções de migration

- Nome `NNN_descricao_curta.sql`, numeração sequencial.
- Nunca editar uma migration já aplicada; criar uma nova.
- Controle em `schema_migrations (version text PK, applied_at timestamptz)`.

## Depende de / é usado por

- Depende de `config/env.js`.
- Usado por `server.js` (boot), `repositories/` (queries) e `services/` (transações).

## Armadilhas

- Nunca usar `pool.query` dentro de `withTransaction`: usar o `client` recebido.
- `gen_random_uuid()` é nativo no Postgres 13+ (ok no 16), sem extensão.
- A view `item_prices` só considera compras `finished` com `price` preenchido.
- O índice parcial `purchases_one_open` garante no máximo uma compra aberta por família; violação deve virar erro de conflito no service.
