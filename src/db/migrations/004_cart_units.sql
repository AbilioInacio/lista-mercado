-- 004_cart_units.sql
-- Carrinho rápido (M10): a unidade passa a ser por item da compra.
-- O item da lista mantém a própria unidade; aqui fica a unidade usada no mercado.

ALTER TABLE purchase_items
  ADD COLUMN unit text NOT NULL DEFAULT 'un';

-- Backfill com a unidade atual do item (compras antigas continuam coerentes).
UPDATE purchase_items pi
SET unit = i.unit
FROM items i
WHERE i.id = pi.item_id;

ALTER TABLE purchase_items
  ADD CONSTRAINT purchase_items_unit_check
  CHECK (unit IN ('un', 'kg', 'g', 'L', 'ml', 'pct'));
