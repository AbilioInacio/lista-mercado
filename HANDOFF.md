# HANDOFF — estado atual do projeto

Última atualização: 2026-12-06

## Resumo

App de lista de compras compartilhada por família. MVP web/PWA com Node.js + Express + EJS + PostgreSQL + Docker, SQL puro e renderização no servidor. M0 (base), M1 (contas e família), M2 (lista de itens) e M3 (ida ao mercado) estão prontos e validados; a próxima fase é o M4 (histórico e preços).

## Estado atual

- **Fases concluídas:** DOC, M0, M1, M2 e M3.
- **Fase atual:** nenhuma em andamento. Próxima: M4 (histórico e preços).
- **Ambiente:** `docker compose up -d` sobe app + Postgres. App em http://localhost:3001, banco em `localhost:5434`.
- **Banco:** 2 migrations aplicadas; 7 tabelas + view `item_prices`. Dados de teste removidos; a conta/família real foi preservada.
- **Auth:** registro/login/logout, sessão em Postgres (30 dias, `rolling`), CSRF, rate-limit, família automática e convite por código.
- **Lista (M2):** CRUD de itens e categorias, agrupamento por categoria, prioridade, autor, filtros e confirmação de remoção.
- **Compra (M3):** iniciar com loja, checklist, comprado/não comprado/sem marcação, preço total opcional, total gasto, finalizar e cancelar.
- **Git:** `main` com remote `origin` no GitHub (`AbilioInacio/lista-mercado`) e push inicial feito. Os commits de M4, M5 e M6 ainda serão enviados.

## O que foi feito

1. Definição do produto e do escopo do MVP (login, família por convite, lista colaborativa, compra, preços).
2. Arquitetura em camadas: `route → service → model → repository → PostgreSQL`.
3. Modelagem do banco (6 tabelas de domínio + `session` + view de preços).
4. Governança: `AGENTS.md`, `PLANO.md`, `TAREFAS.md`, `HANDOFF.md` e `CONTEXT.md` por pasta.
5. M0: Docker Compose, Express + EJS, `helmet`, pool `pg`, runner de migrations, `/health`, 404/500 e CSS base.
6. M1: modelos de usuário/família, repositórios, services de auth/família, sessão `connect-pg-simple`, CSRF, rate-limit, telas de login/registro/família.
7. M2: models de categoria/item e constantes, repositórios, services, rotas de itens/categorias, views da lista e de categorias, JS de confirmação e CSS.
8. M3: model de compra, repositórios de compra e itens da compra, service de compra, rotas `/compras`, telas de início/checklist, alerta de aviso, CSS e mapeamento de 409.
9. Migrations: schema completo (incluindo `session`) e `seed_family_categories(uuid)`.
10. Git: `git init -b main`, `.gitattributes` (LF) e identidade local configurada.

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
| Compra             | Entidade própria, um mercado por compra, uma compra aberta por família |
| Item não comprado  | Continua `pending` e entra na próxima compra                        |
| Item comprado      | Vai para histórico, mantém o mesmo `id` e o histórico de preço      |
| Checklist          | Copia os itens pendentes no início e sincroniza a cada abertura (itens novos entram) |
| Situação na compra | `bought` aceita `true`, `false` ou `NULL` (sem marcação)            |
| Preço              | Opcional, por item, **total da linha**, com 2 casas; pago se comprado, visto se não comprado |
| Total gasto        | Soma apenas itens comprados; exibido em BRL                         |
| Finalizar          | Baixa só nos comprados (status, `bought_at`, quantidade usada); demais seguem pendentes |
| Cancelar           | Apaga a compra e os `purchase_items`; itens permanecem pendentes    |
| Prioridade         | 3 níveis (1 alta, 2 média, 3 baixa)                                 |
| Categorias         | 11 padrão por família, editáveis; nome único por família (case-insensitive) |
| Remover categoria  | Itens continuam na lista como "Sem categoria" (`ON DELETE SET NULL`) |
| Adicionar item     | Formulário inline na lista (`<details>`), sem página separada       |
| Filtros            | Categoria, prioridade e autor, combináveis por query string         |
| Confirmação        | `data-confirm` em `public/js/app.js`; ações funcionam sem JS        |
| Quantidade         | `numeric(10,3)`; aplicação trata como string decimal (vírgula na tela) |
| Permissões         | Todos os membros editam tudo; autor original nunca muda             |
| Layout EJS         | Composição por `partials/head` + `nav` + `footer`, sem biblioteca   |
| Portas do host     | App `3001` (3000 ocupada), Postgres `5434` (5433 ocupada)           |
| Migrations no boot | Sim em dev (`RUN_MIGRATIONS=true`), configurável                    |

## Validações do M3

Testado via HTTP e SQL (dados de teste removidos ao final):

- `/compras/nova` deslogado redireciona para `/login`; família sem itens vê o aviso e não inicia compra (400);
- loja vazia retorna 400; compra válida copia os 3 itens pendentes sem marcação;
- segunda compra aberta é bloqueada e redireciona para a compra existente;
- checklist agrupa por categoria, mostra loja, resumo e total inicial `R$ 0,00`;
- marcar comprado com quantidade e preço `12,50`; marcar não comprado com preço `9,90`;
- total gasto soma apenas o comprado (`R$ 12,50`);
- quantidade `0`, preço `abc` e situação inválida retornam 400 preservando o preço digitado;
- erros de validação não alteram o item no banco;
- compra/item de outra família retorna 404;
- finalizar grava `status = 'finished'` e `finished_at`, dá baixa no comprado (quantidade `2.000`), mantém não comprado e sem marcação pendentes;
- preço pago e preço visto ficam gravados em `purchase_items`;
- compra finalizada não abre o checklist e finalizar de novo não quebra;
- item criado durante a compra entra no checklist ao reabrir;
- cancelar apaga a compra e mantém os itens pendentes;
- POST sem `_csrf` retorna 403 com a página de erro renderizando.

## Pendências / dúvidas abertas

- Nenhuma bloqueante.
- O detalhamento de compras finalizadas e o histórico de preços (`GET /historico`, `GET /itens/:id/precos`) ficam para o M4.

## Próximo passo

Executar **M4** (histórico e preços):

1. `history.routes.js` com lista de compras finalizadas e detalhe.
2. `reports.repo.js`/`price.service.js` para consultar `item_prices` e totais.
3. Histórico de preço por item (pago vs. visto) e sparkline SVG.
4. Reativar item comprado sem perder histórico.
5. Atualizar `CONTEXT.md`, `TAREFAS.md` e este `HANDOFF.md`; commit da fase.

Antes de começar, apresentar o plano detalhado do M4 e aguardar aprovação (regra 1.2 do `AGENTS.md`).

## Sequência acordada

1. **M4** — histórico e preços; ao fechar, docs + **commit local**.
2. **M5** — polimento e PWA; ao fechar, docs + **commit local**.
3. **M6** — redesign mobile-first, em **chat novo** (contexto limpo), usando a skill local em `skills/frontend-mobile-first/`. Inclui pesquisa de uma **paleta contextual** (mercado/família) e variáveis CSS `:root` de fácil troca, com contraste WCAG AA.
4. **Push final** — só depois do M6 e de qualquer tarefa extra que surgir no caminho. Até lá, os commits ficam locais.

O M6 está registrado no `TAREFAS.md` e não começa antes do push.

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
- Após editar `src/app.js`, reiniciar: `docker compose restart app` (o `node --watch` não recarrega de forma confiável no Docker/Windows)

## Arquivos-chave

- `AGENTS.md` — regras obrigatórias de trabalho.
- `PLANO.md` — produto, escopo, schema e rotas.
- `TAREFAS.md` — divisão de tarefas e status.
- `CONTEXT.md` — mapa do repositório e das camadas.
- `src/db/migrations/001_init.sql` — schema completo.
- `src/app.js` — ordem dos middlewares e rotas.
- `src/services/auth.service.js` e `src/services/family.service.js` — regras de conta/família.
- `src/services/item.service.js` e `src/services/category.service.js` — regras da lista.
- `src/services/purchase.service.js` — regras da compra.
- `src/views/items/index.ejs` — lista, formulário inline e filtros.
- `src/views/purchases/show.ejs` — checklist e resumo da compra.
