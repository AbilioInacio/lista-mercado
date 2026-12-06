-- 001_init.sql
-- Schema inicial do app de lista de mercado.
-- Prioridade: 1 = alta, 2 = média, 3 = baixa.

CREATE TABLE families (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  invite_code text NOT NULL UNIQUE,
  created_by  uuid,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL,
  email         text NOT NULL,
  password_hash text NOT NULL,
  family_id     uuid REFERENCES families(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX users_email_lower ON users (lower(email));
CREATE INDEX users_family_id ON users (family_id);

ALTER TABLE families
  ADD CONSTRAINT families_created_by_fk
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;

CREATE TABLE categories (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id  uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  name       text NOT NULL,
  position   int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX categories_family_name ON categories (family_id, lower(name));

CREATE TABLE items (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id   uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  name        text NOT NULL,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  priority    smallint NOT NULL DEFAULT 2 CHECK (priority IN (1, 2, 3)),
  quantity    numeric(10, 3) NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit        text NOT NULL DEFAULT 'un',
  status      text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'bought')),
  notes       text,
  created_by  uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  bought_at   timestamptz
);

CREATE INDEX items_family_status ON items (family_id, status);
CREATE INDEX items_category ON items (category_id);

CREATE TABLE purchases (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id   uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  store_name  text NOT NULL,
  status      text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'finished')),
  started_by  uuid REFERENCES users(id) ON DELETE SET NULL,
  started_at  timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  notes       text
);

-- No máximo uma compra aberta por família.
CREATE UNIQUE INDEX purchases_one_open ON purchases (family_id) WHERE status = 'open';
CREATE INDEX purchases_family_status ON purchases (family_id, status);

CREATE TABLE purchase_items (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_id uuid NOT NULL REFERENCES purchases(id) ON DELETE CASCADE,
  item_id     uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  bought      boolean,
  quantity    numeric(10, 3) NOT NULL CHECK (quantity > 0),
  price       numeric(10, 2) CHECK (price >= 0),
  note        text,
  updated_by  uuid REFERENCES users(id) ON DELETE SET NULL,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (purchase_id, item_id)
);

CREATE INDEX purchase_items_item ON purchase_items (item_id);

-- Histórico de preço por item. Preço é sempre informado manualmente.
CREATE VIEW item_prices AS
SELECT
  pi.item_id,
  p.id AS purchase_id,
  p.family_id,
  p.store_name,
  p.finished_at,
  pi.price,
  pi.bought,
  pi.quantity,
  round(pi.price / NULLIF(pi.quantity, 0), 2) AS unit_price
FROM purchase_items pi
JOIN purchases p ON p.id = pi.purchase_id
WHERE pi.price IS NOT NULL
  AND p.status = 'finished';

-- Tabela de sessão do connect-pg-simple (usada a partir do M1).
CREATE TABLE session (
  sid    varchar NOT NULL,
  sess   json NOT NULL,
  expire timestamp(6) NOT NULL,
  CONSTRAINT session_pkey PRIMARY KEY (sid)
);

CREATE INDEX idx_session_expire ON session (expire);
