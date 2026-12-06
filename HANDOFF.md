# HANDOFF — estado atual do projeto

Última atualização: 2026-12-06

## Resumo

App de lista de compras compartilhada por família. MVP web/PWA com Node.js + Express + EJS + PostgreSQL + Docker, SQL puro e renderização no servidor. M0 (base) e M1 (contas e família) estão prontos e validados; a lista de itens começa no M2.

## Estado atual

- **Fases concluídas:** DOC, M0 e M1.
- **Fase atual:** nenhuma em andamento. Próxima: M2 (lista de itens).
- **Ambiente:** `docker compose up -d` sobe app + Postgres. App em http://localhost:3001, banco em `localhost:5434`.
- **Banco:** 3 migrations aplicadas; 7 tabelas + view `item_prices`.
- **Auth:** registro/login/logout, sessão em Postgres (30 dias, `rolling`), CSRF, rate-limit, família automática e convite por código.
- **Git:** `main` com commits de docs, M0 e M1. Sem remote/push ainda.

## O que foi feito

1. Definição do produto e do escopo do MVP (login, família por convite, lista colaborativa, compra, preços).
2. Arquitetura em camadas: `route → service → model → repository → PostgreSQL`.
3. Modelagem do banco (6 tabelas de domínio + `session` + view de preços).
4. Governança: `AGENTS.md`, `PLANO.md`, `TAREFAS.md`, `HANDOFF.md` e `CONTEXT.md` por pasta.
5. M0: Docker Compose, Express + EJS, `helmet`, pool `pg`, runner de migrations, `/health`, 404/500 e CSS base.
6. M1: modelos de usuário/família, repositórios, services de auth/família, sessão `connect-pg-simple`, CSRF, rate-limit, telas de login/registro/família.
7. Migrations: schema completo (incluindo `session`) e `seed_family_categories(uuid)`.
8. Git: `git init -b main`, `.gitattributes` (LF) e identidade local configurada.

## Decisões tomadas

| Tema               | Decisão                                                             |
| ------------------ | ------------------------------------------------------------------- |
| Plataforma         | Web responsivo (PWA)                                                |
| Stack              | Node.js + Express + EJS + Postgres + Docker, SQL puro               |
| Camada `models`    | Entidades JS puras com validação e constantes (sem SQL)             |
| Hash de senha      | `bcryptjs` (JS puro, sem compilação no Alpine)                      |
| Sessão             | `express-session` + `connect-pg-simple`; cookie `sid`, `httpOnly`, `sameSite=lax`, 30 dias, `rolling`; regeneração no login |
| CSRF               | Token por sessão, `timingSafeEqual`, 403 sem token                  |
| Rate-limit         | Em memória: 5 logins falhos/15 min por IP+e-mail; 10 registros/h por IP |
| Família            | Uma por usuário, criada automaticamente no registro                 |
| Convite            | Código de 8 caracteres (sem `I`, `O`, `0`, `1`), rotação manual     |
| Troca de família   | Só quando o usuário é o único membro; com itens, exige confirmação  |
| Compra             | Entidade própria, um mercado por compra                             |
| Item não comprado  | Continua `pending` e entra na próxima compra                        |
| Item comprado      | Vai para histórico, mantém o mesmo `id` e o histórico de preço      |
| Prioridade         | 3 níveis (alta/média/baixa)                                         |
| Categorias         | 11 padrão por família, editáveis (`seed_family_categories`)         |
| Permissões         | Todos os membros editam tudo                                        |
| Preço              | Opcional, por item, com loja herdada da compra                      |
| Layout EJS         | Composição por `partials/head` + `nav` + `footer`, sem biblioteca   |
| Portas do host     | App `3001` (3000 ocupada), Postgres `5434` (5433 ocupada)           |
| Migrations no boot | Sim em dev (`RUN_MIGRATIONS=true`), configurável                    |

## Validações do M1

Testado via HTTP e SQL (dados de teste removidos ao final):

- registro cria usuário + família + 11 categorias; e-mail duplicado não deixa registro parcial;
- login correto redireciona para `/familia`; senha errada devolve 401 genérico;
- 6ª tentativa de login falha devolve 429; POST sem CSRF devolve 403;
- logout destrói a sessão; `/familia` deslogado redireciona para `/login`;
- segundo usuário entra por código e aparece na lista de membros;
- troca de família bloqueada com mais de um membro (403);
- troca com itens exige confirmação e apaga a família antiga em cascata;
- sessão sobrevive a `docker compose restart app`.

## Pendências / dúvidas abertas

- Nenhuma bloqueante.

## Próximo passo

Executar **M2** (lista de itens):

1. `models/category.model.js` e `models/item.model.js` + constantes (`PRIORITY`, `UNIT`).
2. `repositories/categories.repo.js` e `items.repo.js`.
3. `services/category.service.js` e `item.service.js`.
4. CRUD de categorias e itens, com escopo por `family_id`.
5. Lista agrupada por categoria e ordenada por prioridade; filtros.
6. Views `items/index`, `items/form`, `partials/item-card`, `categories/index`.
7. Atualizar `CONTEXT.md`, `TAREFAS.md` e este `HANDOFF.md`; commit da fase.

Antes de começar, apresentar o plano detalhado do M2 e aguardar aprovação (regra 1.2 do `AGENTS.md`).

## Como rodar

```bash
docker compose up --build -d
curl http://localhost:3001/health
```

- App: http://localhost:3001
- Banco no host: `localhost:5434` (`app` / `app`, banco `mercado`)
- Logs: `docker compose logs -f app`
- Migrations manualmente: `docker compose exec app npm run db:migrate`
- Após mudar dependências: `docker compose up --build -d -V` (renova o volume anônimo de `node_modules`)

## Arquivos-chave

- `AGENTS.md` — regras obrigatórias de trabalho.
- `PLANO.md` — produto, escopo, schema e rotas.
- `TAREFAS.md` — divisão de tarefas e status.
- `CONTEXT.md` — mapa do repositório e das camadas.
- `src/db/migrations/001_init.sql` — schema completo.
- `src/app.js` — ordem dos middlewares e rotas.
- `src/services/auth.service.js` e `src/services/family.service.js` — regras de conta/família.
