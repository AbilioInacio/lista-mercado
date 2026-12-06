# CONTEXT — src/repositories/

## Objetivo

Único lugar do projeto com SQL. Cada repositório encapsula as consultas de uma entidade e devolve objetos de domínio (via models), nunca linhas cruas para as rotas.

## O que cada arquivo vai fazer

| Arquivo (a criar) | Responsabilidade |
| ----------------- | ---------------- |
| `users.repo.js` | `findByEmail`, `findById`, `create`, `setFamily`, `listByFamily` |
| `families.repo.js` | `create`, `findById`, `findByInviteCode`, `rotateInviteCode` |
| `categories.repo.js` | `listByFamily`, `create`, `rename`, `remove`, `seedDefaults` |
| `items.repo.js` | `listPending`, `listBought`, `findById`, `create`, `update`, `remove`, `setStatus`, `countByFamily` |
| `purchases.repo.js` | `findOpen`, `start`, `finish`, `listFinished`, `findByIdWithItems` |
| `purchase-items.repo.js` | `upsertMany`, `setBought`, `setPrice`, `listByPurchase`, `syncPendingItems` |
| `reports.repo.js` | Totais por compra, gasto por categoria, histórico de preço por item (view `item_prices`) |

## Contrato

```js
async function listPending(familyId) { ... }   // familyId sempre primeiro
async function create(familyId, data, client) { ... }
```

- Toda função de dados de família recebe `familyId` e filtra por ele.
- SQL sempre parametrizado (`$1`, `$2`); nunca template string com entrada.
- Aceitar um `client` opcional para participar de transação (`src/db/pool.js`).
- Converter com `fromRow`/`toRow` do model correspondente.

## Regras

- Sem regra de negócio (nada de "se status for X, então...").
- Sem `req`/`res`.
- Sem `SELECT *`: listar colunas explicitamente.
- Ordenação padrão: prioridade `ASC`, depois `created_at ASC`.

## Depende de / é usado por

- Depende de: `db/pool.js`, `models/`.
- Usado por: `services/`.

## Armadilhas

- Esquecer o `family_id` numa query é a falha de segurança mais provável do app.
- `purchase_items` tem `UNIQUE (purchase_id, item_id)`: usar `ON CONFLICT` no `upsertMany`.
- A compra aberta é única por família (índice parcial); tratar violação como "já existe compra em andamento".
