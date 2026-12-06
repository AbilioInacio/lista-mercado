# CONTEXT — src/db/

## Objetivo

Infraestrutura de banco: pool de conexões, runner de migrations e a função de seed de categorias. Nenhuma regra de negócio mora aqui. A subpasta `migrations/` tem `CONTEXT.md` próprio com o detalhe de cada SQL.

## O que cada arquivo faz

| Arquivo | Responsabilidade |
| --- | --- |
| `pool.js` | Cria o único `pg.Pool` do processo. Exporta `pool`, `query`, `withTransaction`, `ping` e `close` |
| `migrate.js` | Lê `migrations/*.sql`, aplica as pendentes em transação e registra em `schema_migrations`. Também roda como CLI (`npm run db:migrate`) |
| `migrations/001_init.sql` | 7 tabelas (`families`, `users`, `categories`, `items`, `purchases`, `purchase_items`, `session`), índices, view `item_prices` e índice único parcial `purchases_one_open` |
| `migrations/002_seed_categories.sql` | Função SQL `seed_family_categories(uuid)` com 11 categorias padrão. Idempotente |
| `migrations/003_cart.sql` | Loja padrão “Mercado”, coluna `purchase_items.unit_price` com backfill (`price ÷ quantity`) e recriação da view `item_prices` usando o unitário novo |
| `migrations/004_cart_units.sql` | Coluna `purchase_items.unit` com backfill de `items.unit` e check de unidades válidas: a unidade passa a ser por item da compra (M10) |
| `migrations/005_length_units.sql` | Recria `purchase_items_unit_check` incluindo `m` e `cm`, liberando comprimento no item da compra (M11) |
| `migrations/006_prices_stores.sql` | M12: `stores` (mercado por família, único por caixa/espaço), `purchases.store_id`, `items.product_name/brand/is_package/package_quantity/package_unit`, snapshot da embalagem em `purchase_items`, `price_observations` e view `item_price_history` |
| `seed-demo.js` | Cria a família de demonstração (`demo@lista.local` / `demo1234`) com itens, 2 compras finalizadas e 1 aberta; idempotente e com `--reset` |

## Comportamento

- `runMigrations()` é idempotente e chamado no boot quando `RUN_MIGRATIONS=true`.
- Cada migration roda em transação própria; em falha, faz rollback e lança erro com o nome do arquivo.
- `withTransaction(fn)` entrega um `client` que deve ser usado em **todas** as queries do bloco.
- `ping()` executa `SELECT 1` e é usado pelo `/health` e pelo boot.

## Seed de demonstração

- Roda com `npm run db:seed:demo` (no Docker: `docker compose exec app npm run db:seed:demo`).
- Credenciais: `demo@lista.local` / `demo1234`; família **Família Demo**.
- Sem `--reset`, se a conta já existir apenas avisa e sai (não duplica).
- Com `--reset`, remove **somente** usuários e família demo e recria.
- Recusa rodar com `NODE_ENV=production`.
- Usa `authService.register` + services de item/compra; não executa SQL direto.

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
- `purchase_items.unit` é um retrato da unidade usada na compra; `items.unit` não muda por causa do carrinho.
- O índice parcial `purchases_one_open` garante no máximo uma compra aberta por família; violação deve virar erro de conflito no service.
