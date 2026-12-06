# CONTEXT — raiz do repositório

## Objetivo

App de lista de compras compartilhada por família (MVP web/PWA). Este arquivo é o mapa geral: estrutura, camadas e onde cada assunto mora.

## Documentos de governança

| Arquivo | Papel |
| --- | --- |
| `AGENTS.md` | Regras obrigatórias: plano antes de mudar, contexto, tarefas, handoff |
| `PLANO.md` | Produto, escopo, modelo de dados, rotas e fases |
| `TAREFAS.md` | Divisão de tarefas, descrição e status |
| `HANDOFF.md` | Estado atual, decisões, pendências e próximo passo |
| `CONTEXT.md` | Este mapa (raiz) |

## Árvore

```
/
├── AGENTS.md · PLANO.md · TAREFAS.md · HANDOFF.md · CONTEXT.md
├── docs/                 # decisões e ADRs
├── docker-compose.yml    # app + Postgres 16 (host: app 3001, db 5434)
├── Dockerfile            # node:22-alpine, non-root
├── .env.example          # variáveis de ambiente documentadas
├── .gitattributes        # normalização de fim de linha (LF)
├── package.json          # scripts start/dev/db:migrate
├── package-lock.json
└── src/
    ├── app.js            # monta o Express
    ├── server.js         # bootstrap
    ├── config/           # env
    ├── db/               # pool + migrations + seed
    ├── models/           # (a criar) entidades + validação
    ├── repositories/     # (a criar) SQL puro
    ├── services/         # (a criar) regras de negócio
    ├── routes/           # health (hoje)
    ├── middleware/       # error (hoje)
    ├── views/            # partials, em-breve, erros
    └── public/           # css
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

## Fluxo de uma requisição

1. `server.js` valida o banco, roda migrations e escuta a porta.
2. `app.js` registra middlewares globais e as rotas.
3. A rota valida a entrada e chama um `service`.
4. O `service` aplica a regra, usa `model` para validar e `repository` para persistir.
5. O `repository` executa SQL parametrizado no pool.
6. A rota renderiza uma view EJS ou redireciona com flash.

## Ambiente local

| Serviço | Endereço |
| --- | --- |
| App | http://localhost:3001 |
| Health | http://localhost:3001/health |
| Postgres (host) | localhost:5434 (`app`/`app`, banco `mercado`) |

## Convenções rápidas

- Tudo que é da família filtra por `family_id` do usuário logado.
- Dinheiro nunca em `float`; banco usa `numeric(10,2)`.
- SQL só em `repositories/`, sempre parametrizado.
- Interface e documentação em PT-BR; moeda BRL.
- Toda alteração de pasta exige atualizar o `CONTEXT.md` dela.

## Depende de / é usado por

- Nada acima na hierarquia. É o ponto de entrada da documentação.
