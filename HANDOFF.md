# HANDOFF — estado atual do projeto

Última atualização: 2026-12-06

## Resumo

App de lista de compras compartilhada por família. MVP web/PWA com Node.js + Express + EJS + PostgreSQL + Docker, SQL puro e renderização no servidor. A base técnica (M0) está pronta e rodando; a autenticação começa no M1.

## Estado atual

- **Fase concluída:** DOC e M0.
- **Fase atual:** nenhuma em andamento. Próxima: M1 (contas e família).
- **Ambiente:** `docker compose up -d` sobe app + Postgres. App em http://localhost:3001, banco em `localhost:5434`.
- **Banco:** migrations `001_init.sql` e `002_seed_categories.sql` aplicadas; 7 tabelas + view `item_prices`.
- **Health:** `GET /health` → `200 {"status":"ok","db":"ok"}`; retorna `503` sem banco.
- **Git:** repositório inicializado em `main`, com 2 commits (`docs` e `feat` da base M0). Sem remote/push ainda.

## O que foi feito

1. Definição do produto e do escopo do MVP (login, família por convite, lista colaborativa, compra, preços).
2. Arquitetura em camadas: `route → service → model → repository → PostgreSQL`.
3. Modelagem do banco (6 tabelas de domínio + `session` + view de preços).
4. Estrutura de governança: `AGENTS.md`, `PLANO.md`, `TAREFAS.md`, `HANDOFF.md` e `CONTEXT.md` por pasta.
5. M0: Docker Compose, Dockerfile, Express + EJS, `helmet`, pool `pg`, runner de migrations, `/health`, 404/500, placeholder e CSS base.
6. Migrations: schema completo (incluindo a tabela `session` do `connect-pg-simple`) e função `seed_family_categories(uuid)`.
7. Git: `git init -b main`, `.gitattributes` com normalização LF e identidade local configurada.

## Decisões tomadas

| Tema               | Decisão                                                             |
| ------------------ | ------------------------------------------------------------------- |
| Plataforma         | Web responsivo (PWA)                                                |
| Stack              | Node.js + Express + EJS + Postgres + Docker, SQL puro               |
| Autenticação       | E-mail + senha com bcrypt e sessão em cookie (`express-session` + `connect-pg-simple`) |
| Família            | Uma por usuário, entrada por código de convite                      |
| Compra             | Entidade própria, um mercado por compra                             |
| Item não comprado  | Continua `pending` e entra na próxima compra                        |
| Item comprado      | Vai para histórico, mantém o mesmo `id` e o histórico de preço      |
| Prioridade         | 3 níveis (alta/média/baixa)                                         |
| Categorias         | 11 padrão por família, editáveis (`seed_family_categories`)         |
| Permissões         | Todos os membros editam tudo                                        |
| Preço              | Opcional, por item, com loja herdada da compra                      |
| Camada `models`    | Entidades JS puras com validação e constantes (sem SQL)             |
| Layout EJS         | Composição por `partials/head` + `partials/footer`, sem biblioteca  |
| Portas do host     | App `3001` (3000 ocupada), Postgres `5434` (5433 ocupada)           |
| Migrations no boot | Sim em dev (`RUN_MIGRATIONS=true`), configurável                    |

## Pendências / dúvidas abertas

- Nenhuma bloqueante.

## Próximo passo

Executar **M1** (contas e família):

1. `models/user.model.js` + `models/family.model.js` e `models/errors.js`.
2. `repositories/users.repo.js` e `repositories/families.repo.js`.
3. `services/auth.service.js` e `services/family.service.js`.
4. Middlewares `session` (connect-pg-simple), `locals`, `flash`, `csrf`, `auth` e `rate-limit`.
5. Rotas de registro/login/logout e família (criar, convite, entrar por código).
6. Views `auth/login`, `auth/registro`, `family/index`, `partials/nav`, `partials/flash`.
7. Chamar `seed_family_categories($1)` ao criar família.
8. Atualizar `CONTEXT.md`, `TAREFAS.md` e este `HANDOFF.md`.

Antes de começar, apresentar o plano detalhado do M1 e aguardar aprovação (regra 1.2 do `AGENTS.md`).

## Como rodar

```bash
docker compose up --build -d
curl http://localhost:3001/health
```

- App: http://localhost:3001
- Banco no host: `localhost:5434` (`app` / `app`, banco `mercado`)
- Logs: `docker compose logs -f app`
- Migrations manualmente: `docker compose exec app npm run db:migrate`

## Arquivos-chave

- `AGENTS.md` — regras obrigatórias de trabalho.
- `PLANO.md` — produto, escopo, schema e rotas.
- `TAREFAS.md` — divisão de tarefas e status.
- `CONTEXT.md` — mapa do repositório e das camadas.
- `src/db/migrations/001_init.sql` — schema completo.
- `src/app.js` / `src/server.js` — entrada da aplicação.
