# CONTEXT — src/db/migrations/

## Objetivo

Migrations SQL numeradas que criam e evoluem o schema do PostgreSQL. São aplicadas em ordem pelo runner `src/db/migrate.js` e registradas em `schema_migrations`.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `001_init.sql` | 7 tabelas (`families`, `users`, `categories`, `items`, `purchases`, `purchase_items`, `session`), índices, view `item_prices` e índice único parcial `purchases_one_open` |
| `002_seed_categories.sql` | Função idempotente `seed_family_categories(uuid)` com as 11 categorias padrão |
| `003_cart.sql` | Loja padrão “Mercado”, `purchase_items.unit_price` com backfill (`price ÷ quantity`) e recriação da view `item_prices` |
| `004_cart_units.sql` | `purchase_items.unit` com backfill de `items.unit` e check das unidades válidas (unidade por item da compra) |
| `005_length_units.sql` | Recria `purchase_items_unit_check` com `m` e `cm` (comprimento) para a calculadora A × B |
| `006_prices_stores.sql` | M12: mercados (`stores`), produto/marca/embalagem no item, snapshot da embalagem na compra, `price_observations` e view `item_price_history` |

## Convenções

- Nome `NNN_descricao_curta.sql`, numeração sequencial e `snake_case`.
- Cada migration roda em transação própria; falha faz rollback.
- **Nunca** editar uma migration já aplicada; criar a próxima.
- Backfill de dinheiro/quantidade usa `numeric`, nunca `float`.
- Funções de seed são idempotentes (`ON CONFLICT`/checagem).

## Depende de / é usado por

- Executado por `src/db/migrate.js` no boot (`RUN_MIGRATIONS=true`) ou via `npm run db:migrate`.
- O schema resultante é consumido por `src/repositories/`.

## Armadilhas

- Recriar a view `item_prices` sempre que uma coluna usada por ela mudar.
- Em banco com dados, o backfill precisa tolerar `NULL` e divisão por zero.
- `gen_random_uuid()` é nativo no Postgres 16; não criar extensão desnecessária.
