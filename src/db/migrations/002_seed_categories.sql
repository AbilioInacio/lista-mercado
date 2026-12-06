-- 002_seed_categories.sql
-- Categorias padrão criadas para cada família nova.
-- Chamada pelo family.service no M1: SELECT seed_family_categories($1);

CREATE OR REPLACE FUNCTION seed_family_categories(p_family_id uuid)
RETURNS void
LANGUAGE sql
AS $$
  INSERT INTO categories (family_id, name, position)
  SELECT p_family_id, defaults.name, defaults.position
  FROM (
    VALUES
      ('Hortifruti', 1),
      ('Açougue e Peixaria', 2),
      ('Padaria', 3),
      ('Mercearia', 4),
      ('Frios e Laticínios', 5),
      ('Bebidas', 6),
      ('Congelados', 7),
      ('Limpeza', 8),
      ('Higiene e Beleza', 9),
      ('Pet', 10),
      ('Outros', 99)
  ) AS defaults(name, position)
  ON CONFLICT DO NOTHING;
$$;

COMMENT ON FUNCTION seed_family_categories(uuid)
  IS 'Cria as categorias padrão de uma família. Idempotente.';
