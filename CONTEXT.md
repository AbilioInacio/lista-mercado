# CONTEXT — raiz do repositório

## Objetivo

App de lista de compras compartilhada por família (MVP web/PWA). Este arquivo é o mapa geral: estrutura, camadas e onde cada assunto mora.

## Documentos de governança

| Arquivo | Papel |
| --- | --- |
| `AGENTS.md` | Regras obrigatórias: plano antes de mudar, contexto, tarefas, handoff, commit por fase |
| `PLANO.md` | Produto, escopo, modelo de dados, rotas e fases |
| `TAREFAS.md` | Índice de fases, descrição e status |
| `HANDOFF.md` | Estado atual, decisões, pendências e próximo passo |
| `CONTEXT.md` | Este mapa (raiz) |
| `.devSpecs/CONTEXT.md` | Mapa da pasta de planejamento e suas regras |
| `.devSpecs/status.md` | Tarefa em andamento, progresso, bloqueios e próximo passo |
| `.devSpecs/history.md` | Histórico append-only de alterações, com problemas e soluções |
| `.devSpecs/tasks/*.md` | Detalhe de cada tarefa/fase (M8, M9...) |

## Árvore

```
/
├── AGENTS.md · PLANO.md · TAREFAS.md · HANDOFF.md · CONTEXT.md
├── .devSpecs/            # planejamento vivo: status, histórico e tarefas
│   ├── CONTEXT.md        # mapa da pasta de planejamento
│   ├── status.md         # tarefa em andamento + progresso
│   ├── history.md        # histórico append-only
│   └── tasks/            # detalhe de cada fase (M8, M9...) + CONTEXT.md
├── docs/                 # decisões, ADRs e registro visual do M6
├── docker-compose.yml    # app + Postgres 16 (host: app 3001, db 5434; containers `lista-mercado`/`lista-mercado-db`)
├── Dockerfile            # node:22-alpine, non-root
├── .env.example          # variáveis de ambiente documentadas
├── .gitattributes        # normalização de fim de linha (LF)
├── package.json          # scripts start/dev/db:migrate/db:seed:demo/test
├── package-lock.json
├── skills/               # skills locais do projeto (M6)
├── tests/                # node:test (modelos + integração)
└── src/
    ├── app.js            # monta o Express e a ordem dos middlewares
    ├── server.js         # bootstrap (ping, migrations, listen, shutdown)
    ├── config/           # env.js
    ├── db/               # pool + migrations + seed de demonstração
    ├── models/           # entidades, validação e erros
    ├── repositories/     # SQL puro por entidade + relatórios
    ├── services/         # regras (auth, family, category, item, purchase, history, price)
    ├── routes/           # health, items, categories, purchases, history, auth, family
    ├── middleware/       # session, auth, flash, locals, csrf, rate-limit, error
    ├── views/            # partials, auth, family, items, categories, purchases, history, errors
    └── public/           # css, js e assets PWA
```

## Camadas

```
route (HTTP) → service (regra) → model (entidade + validação) → repository (SQL) → PostgreSQL
```

| Camada | Pode | Não pode |
| --- | --- | --- |
| `routes/` | ler `req`, renderizar | SQL, regra de negócio |
| `services/` | orquestrar regras | `req`/`res`, SQL direto |
| `models/` | validar, normalizar | banco, `req`/`res` |
| `repositories/` | SQL parametrizado | regra de negócio |
| `views/` | formatação de exibição | consultas, regra de negócio |

## Fluxo de uma requisição autenticada

1. `server.js` valida o banco, roda migrations e escuta a porta.
2. `app.js` aplica `helmet`, parser, estáticos e `/health` (fora da sessão).
3. `sessionMiddleware` carrega a sessão do Postgres; `loadUser` resolve `req.user`.
4. `flash`, `locals` e `csrf` preparam dados e protegem POSTs.
5. A rota chama um `service`.
6. O `service` aplica a regra, usa `model` para validar e `repository` para persistir.
7. A rota renderiza EJS ou redireciona com flash.

## Ambiente local

| Serviço | Endereço | Container |
| --- | --- | --- |
| App | http://localhost:3001 | `lista-mercado` |
| Health | http://localhost:3001/health | `lista-mercado` |
| Postgres (host) | localhost:5434 (`app`/`app`, banco `mercado`) | `lista-mercado-db` |

- Os nomes fixos vêm de `container_name` no `docker-compose.yml` e do `name: lista-mercado`; imagem, rede e volume também usam o prefixo `lista-mercado*` (`lista-mercado-app`, `lista-mercado_default`, `lista-mercado_pgdata`).
- `docker compose ps` lista `lista-mercado` e `lista-mercado-db`; comandos por serviço (`docker compose exec app …`) seguem iguais.

## Convenções rápidas

- Tudo que é da família filtra por `family_id` do usuário logado.
- Dinheiro nunca em `float`; banco usa `numeric(10,2)`.
- Quantidade nunca em `float`; banco usa `numeric(10,3)` e a aplicação trata como string decimal.
- SQL só em `repositories/`, sempre parametrizado.
- Interface e documentação em PT-BR; moeda BRL.
- Lista principal em `/`, agrupada por categoria e prioridade; categorias em `/categorias`.
- Carrinho em `/carrinho` (uma compra aberta por família); `/compras/nova` e `/compras/:id` redirecionam para ele.
- No carrinho o preço é unitário e o total da linha é calculado; finalizar dá baixa só nos itens “No carrinho”.
- Calculadora A × B em `/comparar` (pré-preenchida por item/carrinho): cálculo 100% no navegador, sem POST nem persistência, com base massa/volume/comprimento/contagem.
- Produto é `items.name`/`product_name` (nome-base); marca e embalagem (`2 × 800 g`) são campos separados. Preços manuais ficam em `price_observations` e o histórico unificado em `item_price_history`; mercados em `stores`.
- A página de preços mostra “Comparar marcas e mercados” com variantes do mesmo produto agrupadas por base (kg/L/m/un), filtros de marca/mercado/tipo/período e melhor oferta por seção.
- Skills de apoio ficam em `skills/` (locais do projeto), nunca em configuração global.
- Todo planejamento aprovado vira um arquivo em `.devSpecs/tasks/` antes da implementação; `TAREFAS.md` apenas indexa.
- A tarefa em andamento e o progresso ficam em `.devSpecs/status.md`; o detalhe, em `.devSpecs/tasks/`.
- O histórico de alterações fica em `.devSpecs/history.md` (append-only).
- Toda pasta versionada tem `CONTEXT.md` (exceto `.git/` e `node_modules/`); toda alteração exige atualizar o da pasta e criar o que faltar.
- Ao concluir cada fase, um commit (regra 9 do `AGENTS.md`).

## Depende de / é usado por

- Nada acima na hierarquia. É o ponto de entrada da documentação.
