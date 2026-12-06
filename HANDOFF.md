# HANDOFF — estado atual do projeto

Última atualização: 2026-12-06

## Resumo

App de lista de compras compartilhada por família. MVP web/PWA com Node.js + Express + EJS + PostgreSQL + Docker, SQL puro e renderização no servidor. M0 (base), M1 (contas e família) e M2 (lista de itens) estão prontos e validados; a próxima fase é o M3 (ida ao mercado).

## Estado atual

- **Fases concluídas:** DOC, M0, M1 e M2.
- **Fase atual:** nenhuma em andamento. Próxima: M3 (compra).
- **Ambiente:** `docker compose up -d` sobe app + Postgres. App em http://localhost:3001, banco em `localhost:5434`.
- **Banco:** 3 migrations aplicadas; 7 tabelas + view `item_prices`; dados de teste removidos (1 usuário/família real preservados).
- **Auth:** registro/login/logout, sessão em Postgres (30 dias, `rolling`), CSRF, rate-limit, família automática e convite por código.
- **Lista (M2):** CRUD de itens e categorias, agrupamento por categoria, prioridade, autor, filtros e confirmação de remoção.
- **Git:** `main` com commits de docs, M0, M1 e o commit do M2. Sem remote/push ainda.

## O que foi feito

1. Definição do produto e do escopo do MVP (login, família por convite, lista colaborativa, compra, preços).
2. Arquitetura em camadas: `route → service → model → repository → PostgreSQL`.
3. Modelagem do banco (6 tabelas de domínio + `session` + view de preços).
4. Governança: `AGENTS.md`, `PLANO.md`, `TAREFAS.md`, `HANDOFF.md` e `CONTEXT.md` por pasta.
5. M0: Docker Compose, Express + EJS, `helmet`, pool `pg`, runner de migrations, `/health`, 404/500 e CSS base.
6. M1: modelos de usuário/família, repositórios, services de auth/família, sessão `connect-pg-simple`, CSRF, rate-limit, telas de login/registro/família.
7. M2: models de categoria/item e constantes, repositórios, services, rotas de itens/categorias, views da lista e de categorias, JS de confirmação e CSS.
8. Migrations: schema completo (incluindo `session`) e `seed_family_categories(uuid)`.
9. Git: `git init -b main`, `.gitattributes` (LF) e identidade local configurada.

## Decisões tomadas

| Tema               | Decisão                                                             |
| ------------------ | ------------------------------------------------------------------- |
| Plataforma         | Web responsivo (PWA)                                                |
| Stack              | Node.js + Express + EJS + Postgres + Docker, SQL puro               |
| Camada `models`    | Entidades JS puras com validação e constantes (sem SQL)             |
| Hash de senha      | `bcryptjs` (JS puro, sem compilação no Alpine)                      |
| Sessão             | `express-session` + `connect-pg-simple`; cookie `sid`, `httpOnly`, `sameSite=lax`, 30 dias, `rolling`; regeneração no login |
| CSRF               | Token por sessão, `timingSafeEqual`, 403 sem token; token definido antes da validação para a página 403 renderizar |
| Rate-limit         | Em memória: 5 logins falhos/15 min por IP+e-mail; 10 registros/h por IP |
| Família            | Uma por usuário, criada automaticamente no registro                 |
| Convite            | Código de 8 caracteres (sem `I`, `O`, `0`, `1`), rotação manual     |
| Troca de família   | Só quando o usuário é o único membro; com itens, exige confirmação  |
| Compra             | Entidade própria, um mercado por compra                             |
| Item não comprado  | Continua `pending` e entra na próxima compra                        |
| Item comprado      | Vai para histórico, mantém o mesmo `id` e o histórico de preço      |
| Prioridade         | 3 níveis (1 alta, 2 média, 3 baixa)                                 |
| Categorias         | 11 padrão por família, editáveis; nome único por família (case-insensitive) |
| Remover categoria  | Itens continuam na lista como "Sem categoria" (`ON DELETE SET NULL`) |
| Adicionar item     | Formulário inline na lista (`<details>`), sem página separada       |
| Filtros            | Categoria, prioridade e autor, combináveis por query string         |
| Confirmação        | `data-confirm` em `public/js/app.js`; ações funcionam sem JS        |
| Quantidade         | `numeric(10,3)`; aplicação trata como string decimal (vírgula na tela) |
| Permissões         | Todos os membros editam tudo; autor original nunca muda             |
| Preço              | Opcional, por item, com loja herdada da compra                      |
| Layout EJS         | Composição por `partials/head` + `nav` + `footer`, sem biblioteca   |
| Portas do host     | App `3001` (3000 ocupada), Postgres `5434` (5433 ocupada)           |
| Migrations no boot | Sim em dev (`RUN_MIGRATIONS=true`), configurável                    |

## Validações do M2

Testado via HTTP e SQL (dados de teste removidos ao final):

- `/` deslogado redireciona para `/login`; logado renderiza a lista;
- estado vazio aparece sem itens;
- criação de categoria e bloqueio de duplicata case-insensitive (400, sem 500);
- criação de item com categoria, prioridade, quantidade decimal e observação;
- grupos na ordem da categoria (`position`) e "Sem categoria" por último;
- dentro do grupo, prioridade alta vem antes da baixa;
- quantidade `1,5` exibida como `1,5` (sem `1,500`);
- filtros por categoria, prioridade, autor e combinação dos três;
- edição por outro membro mantém o autor original e atualiza `updated_at`;
- remoção de categoria mantém o item, que passa para "Sem categoria";
- quantidade `0`, prioridade `9` e nome vazio retornam 400 com o formulário preservado;
- item de outra família não abre (404), não é removido e categoria de outra família é rejeitada (400);
- POST `/itens` sem `_csrf` retorna 403 com a página de erro renderizando.

## Pendências / dúvidas abertas

- Nenhuma bloqueante.
- `GET /itens/:id/precos` planejado no `PLANO.md` fica para o M4 (histórico de preços).

## Próximo passo

Executar **M3** (ida ao mercado):

1. `purchase.service.js` e `purchases.repo.js`/`purchase-items.repo.js`.
2. Iniciar compra com loja (uma compra aberta por família).
3. Checklist dos itens pendentes, marcando comprado/não comprado.
4. Registrar preço pago ou preço visto (opcional).
5. Finalizar compra: baixa nos comprados, não comprados seguem `pending`.
6. Retomar compra aberta.
7. Atualizar `CONTEXT.md`, `TAREFAS.md` e este `HANDOFF.md`; commit da fase.

Antes de começar, apresentar o plano detalhado do M3 e aguardar aprovação (regra 1.2 do `AGENTS.md`).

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
- `src/services/item.service.js` e `src/services/category.service.js` — regras da lista.
- `src/views/items/index.ejs` — lista, formulário inline e filtros.
