# PLANO — App de Lista de Mercado

Última atualização: 2026-12-06

## 1. Problema

Evitar esquecer itens do mercado e permitir que uma família monte uma lista compartilhada, registre o que comprou (e por quanto) e acompanhe a variação de preços ao longo do tempo, inclusive de itens que **não** foram comprados.

## 2. Escopo do MVP

**Entra:**

- Cadastro/login com e-mail + senha (sessão em cookie).
- Família única por usuário: criada automaticamente no registro ("Família de {nome}"), com código de convite para entrada.
- Lista colaborativa de itens: nome, categoria, prioridade (alta/média/baixa), quantidade + unidade e autor.
- "Ida ao mercado" (compra): checklist com comprado / não comprado e preço.
- Item não comprado continua pendente para a próxima compra.
- Histórico por compra (total gasto) e histórico de preço por item (comprado vs. só visto).
- Categorias padrão criadas junto da família e editáveis.

**Fora (por agora):**

- Código de barras / foto de produto.
- Notificações push.
- Múltiplas lojas na mesma compra.
- Offline real (funciona como PWA instalável, mas exige rede).
- Papéis de administrador.
- Login social e verificação de e-mail.

## 3. Modelo de domínio

O **item** é a entidade persistente; a **compra** é um evento sobre ele.

```
item criado (pending) ──► entra na próxima compra ──┬── comprado     ──► status "bought" + preço pago
                                                     └── não comprado ──► continua "pending" + preço visto (opcional)
```

- Ao iniciar a compra, todos os itens `pending` da família são puxados para ela.
- Item comprado vira histórico, mas mantém o mesmo `item.id` → histórico de preço contínuo.
- "Adicionar de novo" num item do histórico apenas volta o status para `pending` (não duplica, não perde preço).
- Uma compra = um mercado. Preço é opcional. Quantidade é herdada do item, mas ajustável na compra.

## 4. Modelo de dados (SQL puro)

```sql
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

ALTER TABLE families
  ADD CONSTRAINT families_created_by_fk
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;

CREATE TABLE categories (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id  uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  name       text NOT NULL,
  position   int  NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX categories_family_name ON categories (family_id, lower(name));

CREATE TABLE items (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id   uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  name        text NOT NULL,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  priority    smallint NOT NULL DEFAULT 2 CHECK (priority IN (1,2,3)),
  quantity    numeric(10,3) NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit        text NOT NULL DEFAULT 'un',
  status      text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','bought')),
  notes       text,
  created_by  uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  bought_at   timestamptz
);
CREATE INDEX items_family_status ON items (family_id, status);

CREATE TABLE purchases (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id   uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  store_name  text NOT NULL DEFAULT 'Mercado',
  status      text NOT NULL DEFAULT 'open' CHECK (status IN ('open','finished')),
  started_by  uuid REFERENCES users(id) ON DELETE SET NULL,
  started_at  timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  notes       text
);
CREATE UNIQUE INDEX purchases_one_open ON purchases (family_id) WHERE status = 'open';

CREATE TABLE purchase_items (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_id uuid NOT NULL REFERENCES purchases(id) ON DELETE CASCADE,
  item_id     uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  bought      boolean,
  quantity    numeric(10,3) NOT NULL,
  price       numeric(10,2),
  unit_price  numeric(10,2),
  note        text,
  updated_by  uuid REFERENCES users(id) ON DELETE SET NULL,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (purchase_id, item_id)
);

CREATE VIEW item_prices AS
SELECT pi.item_id, p.id AS purchase_id, p.family_id, p.store_name, p.finished_at,
       pi.price, pi.bought, pi.quantity,
       coalesce(pi.unit_price, round(pi.price / NULLIF(pi.quantity, 0), 2)) AS unit_price
FROM purchase_items pi
JOIN purchases p ON p.id = pi.purchase_id
WHERE pi.price IS NOT NULL AND p.status = 'finished';
```

**Prioridade:** `1 = alta`, `2 = média`, `3 = baixa`.
**Unidades:** `un`, `kg`, `g`, `L`, `ml`, `m`, `cm`, `pct`.

> **M12 (migration 006):** acrescenta `stores`, `price_observations`, `purchases.store_id`, `items.product_name/brand/is_package/package_quantity/package_unit`, snapshot de embalagem em `purchase_items` e a view unificada `item_price_history`. `items.name` é o produto (nome-base); marca e embalagem ficam em campos separados.

## 5. Telas e rotas

| Rota                                                                        | Tela                                              |
| --------------------------------------------------------------------------- | ------------------------------------------------- |
| `GET/POST /login`, `GET/POST /registro`, `POST /logout`                      | autenticação                                      |
| `GET/POST /familia`, `GET/POST /familia/entrar`                              | criar família, membros e código de convite        |
| `GET /`                                                                      | lista ativa agrupada por categoria e prioridade   |
| `GET /itens/:id/editar`, `POST /itens`, `POST /itens/:id/editar`, `POST /itens/:id/remover`, `POST /itens/:id/reativar` | CRUD de item |
| `GET/POST /carrinho`, `POST /carrinho/:id/loja`, `POST /carrinho/:id/salvar`, `POST /carrinho/:id/finalizar`, `POST /carrinho/:id/cancelar` | carrinho/modo mercado |
| `GET /compras/nova`, `GET /compras/:id`                                      | redirecionam para `/carrinho`                     |
| `GET /historico`, `GET /historico/:id`                                       | compras finalizadas + total                       |
| `GET /itens/sugestoes?q=`                                                     | sugestões de produto (JSON, até 8)                |
| `GET/POST /itens/:id/precos`                                                  | histórico unificado + registro manual de preço    |
| `GET /comparar`                                                              | calculadora A × B no navegador, com histórico do item |
| `GET /categorias`, `POST /categorias`, `POST /categorias/:id/editar`, `POST /categorias/:id/remover` | categorias |

Mobile-first: cards, botões grandes, prioridade por cor, feedback via flash.

## 6. Estrutura de pastas

```
/
├── AGENTS.md · PLANO.md · TAREFAS.md · HANDOFF.md · CONTEXT.md
├── .devSpecs/            # status, histórico e tarefas por fase
├── docs/
├── docker-compose.yml
├── Dockerfile
├── .env.example
└── src/
    ├── app.js · server.js
    ├── config/       # env
    ├── db/           # pool + migrations + seed
    ├── models/       # entidades + validação (JS puro)
    ├── repositories/ # SQL puro
    ├── services/     # regras de negócio
    ├── routes/       # HTTP
    ├── middleware/   # auth, flash, csrf, erros
    ├── views/        # EJS
    └── public/       # CSS, JS, manifest PWA
```

## 7. Segurança mínima

- `bcryptjs` para senha (custo 12).
- `express-session` + `connect-pg-simple`.
- Cookie `httpOnly`, `sameSite=lax`, `secure` em produção.
- `helmet` e rate-limit no login.
- Toda query filtrada por `family_id` do usuário logado.
- Token CSRF nos formulários.

## 8. Fases de entrega

| Fase | Entrega                                                                 |
| ---- | ----------------------------------------------------------------------- |
| M0   | Docker, Express + EJS, migrations, healthcheck, CSS base                |
| M1   | Registro/login/logout, criar família, código de convite, entrar por código |
| M2   | Categorias seed, CRUD de itens, lista agrupada                          |
| M3   | Compra: iniciar, checklist, preços, finalizar, baixa nos comprados      |
| M4   | Histórico de compras, totais, histórico de preço, reativar item         |
| M5   | PWA, estados vazios, acessibilidade, seed de demonstração, testes       |
| M6   | Redesign mobile-first, tema claro/escuro e correção de CSS/JS na LAN     |
| M7   | Menu hambúrguer, tema no menu, novo bloco de item e filtros             |
| M8   | Meu carrinho: lista compacta, filtros, preço unitário e total previsto   |
| M9   | Comparação de embalagens, rendimento, histórico e mercados              |

> O detalhe de cada nova fase fica em `.devSpecs/tasks/`; `TAREFAS.md` apenas indexa. A estratégia é obrigatória no `AGENTS.md` (seção 10).

## 9. Premissas

- Uma compra = um mercado; preços em BRL; interface em PT-BR.
- Preço é opcional; item sem preço não entra no gráfico.
- Sem papéis: todos os membros editam e apagam tudo.
- E-mail não é verificado no MVP.
- Sem imagem ou descrição longa de produto.

## 10. Como rodar (dev)

```bash
# opcional: copiar variáveis e ajustar
cp .env.example .env

docker compose up --build -d
curl http://localhost:3001/health
```

- App: http://localhost:3001
- Postgres: `localhost:5434` (`app` / `app`, banco `mercado`)
- Migrations rodam no boot quando `RUN_MIGRATIONS=true`.
- Portas do host foram escolhidas por conflito local: app `3001` (3000 ocupada) e banco `5434` (5433 ocupada).
