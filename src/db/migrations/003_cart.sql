-- 003_cart.sql
-- Modo mercado (M8): loja opcional, preço unitário e total previsto.
-- `purchase_items.price` continua sendo o total da linha (fonte do histórico);
-- `unit_price` é o preço por unidade informado no carrinho.

ALTER TABLE purchases
  ALTER COLUMN store_name SET DEFAULT 'Mercado';

ALTER TABLE purchase_items
  ADD COLUMN unit_price numeric(10, 2) CHECK (unit_price >= 0);

-- Backfill sem alterar `price`: unitário = total da linha ÷ quantidade.
UPDATE purchase_items
SET unit_price = round(price / NULLIF(quantity, 0), 2)
WHERE price IS NOT NULL;

-- Mantém as mesmas colunas e a mesma ordem, apenas com o unitário novo.
CREATE OR REPLACE VIEW item_prices AS
SELECT
  pi.item_id,
  p.id AS purchase_id,
  p.family_id,
  p.store_name,
  p.finished_at,
  pi.price,
  pi.bought,
  pi.quantity,
  coalesce(pi.unit_price, round(pi.price / NULLIF(pi.quantity, 0), 2)) AS unit_price
FROM purchase_items pi
JOIN purchases p ON p.id = pi.purchase_id
WHERE pi.price IS NOT NULL
  AND p.status = 'finished';
