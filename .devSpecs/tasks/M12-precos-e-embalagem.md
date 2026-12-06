# M12 — Preços vistos, mercados, marca e embalagem

| Campo | Valor |
| --- | --- |
| Fase | M12 |
| Status | ⬜ Pendente |
| Responsável | Agente |
| Atualizado em | 2026-12-06 |
| Painel | [status.md](../status.md) |
| Depende de | M10 (carrinho rápido) e M11 (calculadora) concluídos |

## Objetivo

Registrar preço **sem abrir compra**, vinculado a um mercado reutilizável, com identidade por marca e por conteúdo de embalagem — mantendo o custo por kg/L/un comparável entre mercados.

## Decisões

- Preço manual vive em `price_observations`; compras finalizadas continuam em `item_prices`.
- Uma view `item_price_history` une as duas fontes e alimenta a página de preços e relatórios.
- Mercado é registro por família (`stores`), sem duplicar por caixa/acento.
- **Nome-base do produto** (`items.product_name`, ex.: “Leite”) separa o produto dos atributos **marca** e **embalagem**. O agrupamento para comparação entre variantes fica no **M13**; aqui só se captura e exibe.- Marca e “é embalagem” são campos do item; cada marca/tamanho é um item.
- Marcar “é embalagem” **não** muda a quantidade a comprar: ela continua sendo o **número de embalagens**; o conteúdo (`800 g`) é campo próprio e a multiplicação é automática (2 × 800 g = 1,6 kg).
- O marcador é **discreto na linha** do formulário; o campo de conteúdo aparece compacto só quando marcado.
- A normalização por conteúdo vale para o mesmo item (página de preços) e é a base do comparador do **M13**; a calculadora do **M11** é independente e não depende do banco.
- Sem dependências novas.

## Banco (migration `006_prices_stores.sql`)

```sql
CREATE TABLE stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX stores_family_name ON stores (family_id, lower(btrim(name)));

ALTER TABLE items
  ADD COLUMN product_name text,
  ADD COLUMN brand text,
  ADD COLUMN is_package boolean NOT NULL DEFAULT false,
  ADD COLUMN package_quantity numeric(10, 3) CHECK (package_quantity > 0),
  ADD COLUMN package_unit text;

-- Backfill seguro: cada item existente vira o próprio produto (nada agrupa por engano).
UPDATE items SET product_name = name WHERE product_name IS NULL;

CREATE INDEX items_family_product ON items (family_id, lower(btrim(product_name)));

ALTER TABLE purchases ADD COLUMN store_id uuid REFERENCES stores(id) ON DELETE SET NULL;

CREATE TABLE price_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  store_id uuid REFERENCES stores(id) ON DELETE SET NULL,
  store_name text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('seen', 'paid')),
  unit_price numeric(10, 2) NOT NULL CHECK (unit_price >= 0),
  quantity numeric(10, 3) NOT NULL DEFAULT 1,
  unit text NOT NULL,
  package_quantity numeric(10, 3),
  package_unit text,
  observed_at timestamptz NOT NULL DEFAULT now(),
  observed_by uuid REFERENCES users(id) ON DELETE SET NULL,
  note text
);
CREATE INDEX price_observations_item ON price_observations (item_id, observed_at DESC);
CREATE INDEX price_observations_family ON price_observations (family_id, observed_at DESC);
```

- Backfill: `store_name` distintos de `purchases` viram `stores` e preenchem `purchases.store_id`.
- `purchase_items` ganha snapshot de `package_quantity`/`package_unit` para o histórico não mudar se o item mudar.
- View `item_price_history` = `item_prices` ∪ `price_observations`.

## Rotas

| Rota | Função |
| --- | --- |
| `GET /itens/sugestoes?q=` | JSON com até 8 sugestões da família |
| `POST /itens` | Aceita `brand`, `isPackage`, `packageQuantity`, `packageUnit`, preço/mercado opcionais |
| `POST /itens/:id/editar` | Aceita marca e embalagem |
| `POST /itens/:id/precos` | Registra preço visto/pago manual |
| `GET /itens/:id/precos` | Histórico unificado + formulário de registro |

## Tela

- Formulário do item: **Produto (nome-base)** + marca (opcional), checkbox discreto “É embalagem” e, quando marcado, “Conteúdo: [800] [g]”.
- Preço opcional no cadastro; ao digitar, aparece o mercado (select com cadastrados + texto para novo).
- Sugestões: `<datalist>` no servidor (sem JS) e lista enriquecida com JS (último preço/mercado), casando pelo **nome-base do produto**.
- No carrinho e no histórico: “2 × 800 g” e custo por kg quando aplicável.
- Página de preços: origem (compra ou registro), mercado, tipo e sparkline.

## Subtarefas

- [ ] **M12-1 — Migration 006, backfill, snapshots e view unificada**
  - `product_name` com backfill `= name`, `brand`, `is_package`, `package_quantity`/`package_unit`;
  - índice `items (family_id, lower(btrim(product_name)))`;
  - `stores`, `purchases.store_id` e snapshot da embalagem em `purchase_items`;
  - `price_observations` e view `item_price_history`.
- [ ] **M12-2 — Modelos: produto (nome-base), marca, embalagem, observação e normalização**
- [ ] **M12-3 — Repositórios: stores, observações, histórico e sugestões por produto**
- [ ] **M12-4 — Serviços/rotas: item com preço, registrar preço, sugestões JSON**
- [ ] **M12-5 — Views: campos de produto/marca/embalagem, datalist e formulário de preço**
- [ ] **M12-6 — JS: autocomplete, revelar mercado ao digitar preço**
- [ ] **M12-7 — Normalização por conteúdo no mesmo item (preços e comparador M11)**
- [ ] **M12-8 — Testes, validação, docs e commit**

## Arquivos afetados

- `src/db/migrations/006_prices_stores.sql`
- `src/models/constants.js`
- `src/models/item.model.js`
- `src/models/price.model.js`
- `src/models/price-observation.model.js` (novo)
- `src/models/store.model.js` (novo)
- `src/repositories/stores.repo.js` (novo)
- `src/repositories/price-observations.repo.js` (novo)
- `src/repositories/items.repo.js`
- `src/repositories/purchases.repo.js`
- `src/repositories/reports.repo.js`
- `src/services/item.service.js`
- `src/services/price.service.js`
- `src/routes/items.routes.js`
- `src/views/items/index.ejs`
- `src/views/items/form.ejs`
- `src/views/items/prices.ejs`
- `src/views/partials/item-fields.ejs`
- `src/views/purchases/cart.ejs`
- `src/views/partials/cart-item.ejs`
- `src/public/css/app.css`
- `src/public/js/app.js`
- `tests/models.test.js`
- `tests/services.test.js`

## Critérios de aceite

- [ ] Preço visto salvo na lista com mercado existente ou novo, sem abrir compra.
- [ ] Mercado reutilizável; caixa/acento não duplicam.
- [ ] Nome-base (`product_name`), marca e embalagem ficam no item e aparecem no carrinho e no histórico.
- [ ] Sugestões ao digitar casam pelo nome-base e preenchem marca/embalagem/último preço.
- [ ] “2 × 800 g” soma 1,6 kg e o custo por kg continua comparável.
- [ ] Sugestões ao digitar preenchem os campos; funcionam sem JS via `datalist`.
- [ ] Preço novo atualiza último/menor preço.
- [ ] Escopo por família, CSRF e 404.

## Riscos

| Risco | Mitigação |
| --- | --- |
| Mercado duplicado | índice único em `lower(btrim(name))` + normalização |
| Histórico fragmentado | preço por item + mercado; snapshot do nome |
| Preço pago duplicado | compras entram só pela view; observação é manual |
| Autocomplete lento | índice em `lower(name)`, `LIMIT 8`, debounce |
| Backfill errado | validar contagens antes/depois |

## Log de progresso

| Data | Subtarefa | O que foi feito | Validação |
| --- | --- | --- | --- |
| 2026-12-06 | — | Especificação criada e aprovada (renumerada para M12) | — |
