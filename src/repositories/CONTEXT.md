# CONTEXT — src/repositories/

## Objetivo

Único lugar do projeto com SQL. Cada repositório encapsula as consultas de uma entidade e devolve objetos de domínio, nunca linhas cruas.

## O que cada arquivo faz

| Arquivo | Responsabilidade |
| --- | --- |
| `users.repo.js` | `findById`, `findByEmail` (com hash), `create`, `setFamily`, `listByFamily`, `countByFamily`, `removeByFamily` (usado pelo seed demo) |
| `families.repo.js` | `create`, `findById`, `findByInviteCode`, `updateName`, `updateInviteCode`, `setCreatedBy`, `seedCategories`, `countItems`, `remove` |
| `categories.repo.js` | `listByFamily` (com contagem de itens pendentes), `findById`, `findByName`, `create`, `updateName`, `countItems`, `remove` |
| `items.repo.js` | `listPending` (joins com categoria/autor e filtros opcionais), `listAuthors`, `findById`, `create`/`update` (incluem produto, marca e embalagem), `remove`, `reactivate` (bought → pending, limpa `bought_at`, preserva id e histórico), `countPending` |
| `purchases.repo.js` | `create`/`findById`/`findOpenByFamily` (com `store_id`), `updateStore` (loja do carrinho aberto), `finish`, `remove` — compra sempre filtrada por `family_id` |
| `purchase-items.repo.js` | `syncPending` (copia itens pendentes com unidade e snapshot da embalagem), `listByPurchase` (escopo por família, filtros, unidade da compra, produto/marca/embalagem e `LATERAL` com o último preço), `summary`, `updateState`, `updateBatch`, `addItem` (insere/atualiza já como “No carrinho”, copiando o snapshot) e `markBoughtItems` |
| `reports.repo.js` | `listFinished`, `findFinishedById`; `listPricesByItem` — histórico unificado da view `item_price_history`, mais recentes primeiro; `listBestPricesByStore` — menor unitário pago por loja; `listProductVariants` — variantes do mesmo `product_name` com filtros de marca/mercado/tipo/período; `listProductBrands` — marcas do produto para o filtro; `listProductSuggestions` — até 8 produtos por `product_name`, com o último preço/mercado |
| `stores.repo.js` | `listByFamily`, `findById`, `findByName` (mesma chave de caixa/espaço do índice) e `findOrCreate` (sem duplicar mercado) |
| `price-observations.repo.js` | `create` (observação manual com mercado, tipo, preço unitário, quantidade, unidade, snapshot de embalagem e autor) e `listByItem` |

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
- `categories.repo.remove` **não** apaga itens: o FK `items.category_id` é `ON DELETE SET NULL`. Use `countItems` antes para informar quantos ficaram sem categoria.
- `items.repo.listPending` recebe filtros já validados; valores inválidos devem chegar como `null` para não quebrar o cast `$2::uuid`.
- O `ORDER BY` da lista (`c.position NULLS LAST`, `lower(c.name)`, `priority`, `created_at`) é o que garante o agrupamento e a ordem exibidos.
- `purchase_items` guarda um retrato do item na compra (`quantity`, `unit`, `price`, `note`, `package_quantity`, `package_unit`); a única coluna mutável do item é a situação.
- `purchase-items.repo.syncPending` usa `ON CONFLICT (purchase_id, item_id) DO NOTHING`, copia a embalagem do item e pode rodar a cada abertura sem duplicar linhas.
- `updateState` faz join com `purchases` para exigir `family_id` e `status = 'open'` no próprio SQL; se a compra fechar no meio, nada é gravado.
- `markBoughtItems` só altera itens `pending` comprados naquela compra; os demais continuam pendentes.
- `price`, `unit_price` e `quantity` saem do banco com `::text` para não virarem `Number` no driver.
- `listByPurchase` exige `family_id` e faz `JOIN purchases`; produto/marca/embalagem vêm do item e o snapshot da embalagem usa `coalesce(purchase_items, items)`.
- `updateBatch` roda um `UPDATE` por item dentro da transação; se um `itemId` não pertencer ao carrinho, devolve em `missing` para o service virar 404/409.
- `updateBatch` grava também `unit` (`$10`); `addItem` usa `INSERT ... SELECT` com `ON CONFLICT`, copia a embalagem do item e devolve `null` se a compra não estiver aberta.
- `summary` calcula `selected_count` e `estimated_total` com os itens `bought IS TRUE`; `total_spent` continua existindo para o histórico.
- `listBestPricesByStore` usa `DISTINCT ON (store_name)` para pegar o menor unitário de cada loja e depois ordena globalmente; só considera preços pagos (`bought IS TRUE`), agora incluindo observações.
- `stores.findOrCreate` usa `ON CONFLICT DO NOTHING` e relê pela chave normalizada; o índice único cobre caixa/espaço, não acento.
- `listProductSuggestions` é `LIMIT 8` e uma linha por `product_name`; o último preço vem de `item_price_history` via `LATERAL`.
- `listProductVariants` filtra por `family_id` + `lower(btrim(product_name))`, aplica marca/mercado/tipo e `make_interval(days => $6)` no SQL, devolve no máximo 200 linhas e não faz conta de dinheiro.
- A embalagem da variante vem do snapshot (`h.package_quantity`/`h.package_unit`), não do item atual; marca e `is_package` vêm de `items`.
