-- 006_prices_stores.sql
-- M12: mercados reutilizáveis, identidade do produto (nome-base/marca/embalagem),
-- snapshot da embalagem na compra e observações de preço.

-- ── Mercados ────────────────────────────────────────────────
CREATE TABLE stores (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id  uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  name       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Caixa e espaços não duplicam; acentos continuam distintos (decisão do M12).
CREATE UNIQUE INDEX stores_family_name ON stores
  (family_id, lower(regexp_replace(btrim(name), '\s+', ' ', 'g')));

ALTER TABLE purchases
  ADD COLUMN store_id uuid REFERENCES stores(id) ON DELETE SET NULL;

-- Backfill: cada nome distinto por família vira um mercado reutilizável.
INSERT INTO stores (family_id, name)
SELECT DISTINCT ON (
         p.family_id,
         lower(regexp_replace(btrim(p.store_name), '\s+', ' ', 'g'))
       )
       p.family_id,
       regexp_replace(btrim(p.store_name), '\s+', ' ', 'g') AS name
FROM purchases p
WHERE btrim(p.store_name) <> ''
ORDER BY p.family_id,
         lower(regexp_replace(btrim(p.store_name), '\s+', ' ', 'g')),
         p.started_at;

UPDATE purchases p
SET store_id = s.id
FROM stores s
WHERE s.family_id = p.family_id
  AND lower(regexp_replace(btrim(s.name), '\s+', ' ', 'g'))
      = lower(regexp_replace(btrim(p.store_name), '\s+', ' ', 'g'));

-- ── Produto, marca e embalagem ─────────────────────────────
ALTER TABLE items
  ADD COLUMN product_name text,
  ADD COLUMN brand text,
  ADD COLUMN is_package boolean NOT NULL DEFAULT false,
  ADD COLUMN package_quantity numeric(10, 3) CHECK (package_quantity > 0),
  ADD COLUMN package_unit text;

-- Backfill seguro: cada item existente vira o próprio produto.
UPDATE items SET product_name = name WHERE product_name IS NULL;

CREATE INDEX items_family_product ON items (family_id, lower(btrim(product_name)));

-- Snapshot da embalagem no item da compra (não muda se o item mudar depois).
ALTER TABLE purchase_items
  ADD COLUMN package_quantity numeric(10, 3) CHECK (package_quantity > 0),
  ADD COLUMN package_unit text;

UPDATE purchase_items pi
SET package_quantity = i.package_quantity,
    package_unit = i.package_unit
FROM items i
WHERE i.id = pi.item_id;

-- ── Observações de preço (sem abrir compra) ────────────────
CREATE TABLE price_observations (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id        uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  item_id          uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  store_id         uuid REFERENCES stores(id) ON DELETE SET NULL,
  store_name       text NOT NULL,
  kind             text NOT NULL CHECK (kind IN ('seen', 'paid')),
  unit_price       numeric(10, 2) NOT NULL CHECK (unit_price >= 0),
  quantity         numeric(10, 3) NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit             text NOT NULL,
  package_quantity numeric(10, 3) CHECK (package_quantity > 0),
  package_unit     text,
  observed_at      timestamptz NOT NULL DEFAULT now(),
  observed_by      uuid REFERENCES users(id) ON DELETE SET NULL,
  note             text
);

CREATE INDEX price_observations_item ON price_observations (item_id, observed_at DESC);
CREATE INDEX price_observations_family ON price_observations (family_id, observed_at DESC);

-- ── Histórico unificado (compras + observações) ───────────
CREATE VIEW item_price_history AS
SELECT
  'purchase'::text AS source,
  ip.item_id,
  ip.purchase_id,
  NULL::uuid AS observation_id,
  ip.family_id,
  p.store_id,
  ip.store_name,
  ip.finished_at,
  ip.price,
  ip.bought,
  ip.quantity,
  pi.unit,
  ip.unit_price,
  pi.package_quantity,
  pi.package_unit,
  pi.note,
  pi.updated_by AS recorded_by
FROM item_prices ip
JOIN purchases p ON p.id = ip.purchase_id
JOIN purchase_items pi
  ON pi.purchase_id = ip.purchase_id
 AND pi.item_id = ip.item_id

UNION ALL

SELECT
  'observation'::text AS source,
  o.item_id,
  NULL::uuid AS purchase_id,
  o.id AS observation_id,
  o.family_id,
  o.store_id,
  o.store_name,
  o.observed_at AS finished_at,
  round(o.unit_price * o.quantity, 2)::numeric(10, 2) AS price,
  (o.kind = 'paid') AS bought,
  o.quantity,
  o.unit,
  o.unit_price,
  o.package_quantity,
  o.package_unit,
  o.note,
  o.observed_by AS recorded_by
FROM price_observations o;
