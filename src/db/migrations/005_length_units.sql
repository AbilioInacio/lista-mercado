-- 005_length_units.sql
-- Calculadora simples (M11): unidades de comprimento m/cm.
-- A constraint nasceu na 004 só com massa, volume e contagem; recria com a lista completa.

ALTER TABLE purchase_items
  DROP CONSTRAINT IF EXISTS purchase_items_unit_check;

ALTER TABLE purchase_items
  ADD CONSTRAINT purchase_items_unit_check
  CHECK (unit IN ('un', 'kg', 'g', 'L', 'ml', 'pct', 'm', 'cm'));
