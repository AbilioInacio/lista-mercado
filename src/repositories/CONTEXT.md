# CONTEXT — src/repositories/

## Objetivo

Único lugar do projeto com SQL. Cada repositório encapsula as consultas de uma entidade e devolve objetos de domínio, nunca linhas cruas.

## O que cada arquivo faz

| Arquivo | Responsabilidade |
| --- | --- |
| `users.repo.js` | `findById`, `findByEmail` (com hash), `create`, `setFamily`, `listByFamily`, `countByFamily` |
| `families.repo.js` | `create`, `findById`, `findByInviteCode`, `updateName`, `updateInviteCode`, `setCreatedBy`, `seedCategories`, `countItems`, `remove` |

Planejados para as próximas fases: `categories.repo.js`, `items.repo.js`, `purchases.repo.js`, `purchase-items.repo.js`, `reports.repo.js`.

## Contrato

```js
async function findById(id, client = db) { ... }
async function create(data, client = db) { ... }
```

- Todo método aceita um `client` opcional como **último** parâmetro para participar de transação; o default é o pool (`db`).
- Funções de dados de família recebem `familyId` e filtram por ele.
- SQL sempre parametrizado (`$1`, `$2`); nunca interpolar entrada.
- Colunas listadas explicitamente (sem `SELECT *`).

## Regras

- Sem regra de negócio (nada de "se status for X...").
- Sem `req`/`res`.
- Retornar sempre model (`fromRow`), nunca `row` cru.

## Depende de / é usado por

- Depende de: `db/pool.js` e `models/`.
- Usado por: `services/`.

## Armadilhas

- Esquecer o `family_id` numa query é a falha de segurança mais provável do app.
- Em transação, usar o `client` recebido; nunca `pool.query` no meio dela.
- `seedCategories` chama a função SQL `seed_family_categories($1)`, criada na migration 002.
- `remove` apaga a família em cascata (categorias, itens, compras). Só usar no fluxo de troca de família, quando ela ficou sem membros.
