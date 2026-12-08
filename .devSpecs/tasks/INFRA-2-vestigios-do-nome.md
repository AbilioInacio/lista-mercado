# INFRA-2 — Zerar vestígios do prefixo antigo

| Campo | Valor |
| --- | --- |
| Fase | INFRA-2 |
| Status | ✅ Concluído |
| Responsável | Agente |
| Atualizado em | 2026-12-08 |
| Painel | [status.md](../status.md) |
| Depende de | INFRA-1 (containers `lista-mercado`/`lista-mercado-db`) |

## Objetivo

Eliminar o prefixo que o Compose derivava do nome antigo da pasta dos objetos Docker e da documentação viva, para que quem retomar o projeto não encontre vestígios dele.

## Decisões

- Adotar `name: lista-mercado` no topo do `docker-compose.yml`: projeto, imagem, rede e volume passam a `lista-mercado*`.
- **Migrar o volume do banco** para `lista-mercado_pgdata` por cópia (db parado), em vez de deixar o nome derivado da pasta. Volume declarado com `name: lista-mercado_pgdata` explícito.
- Apagar depois da validação: volume, imagem e rede antigos.
- Docs atuais reescritas sem citar o prefixo antigo; a entrada INFRA-1 do `history.md` é ajustada (exceção autorizada pelo usuário).
- O commit INFRA-1 **não** é reescrito (decisão do usuário): as menções antigas continuam visíveis em `git show c0e0988`, mas não no conteúdo final do repositório.
- Sem dependências novas.

## Escopo

**Entra**

- `name: lista-mercado` e volume nomeado no `docker-compose.yml`.
- Cópia do volume do banco para o nome novo e validação dos dados.
- Remoção de containers, rede, imagem e volume antigos.
- Reescrita das menções nas docs atuais.

**Não entra**

- Renomear a pasta no disco (feito depois, à parte, e registrado no `HANDOFF.md` e no `history.md`).
- Reescrever commits já criados.
- Tocar em recursos de outros projetos da máquina.

## Subtarefas

- [x] Registrar a tarefa e apontar no `status.md`
- [x] Derrubar o projeto antigo (containers + rede, mantendo volumes)
- [x] Copiar o volume do banco para o nome novo
- [x] `name: lista-mercado` e volume `lista-mercado_pgdata` no compose
- [x] Subir o projeto novo e validar dados/health/login
- [x] Apagar volume, imagem e rede antigos + volumes órfãos
- [x] Reescrever as menções nas docs e no `history.md`
- [x] Verificar vestígios (repo, git log, objetos Docker) e commitar

## Arquivos afetados

| Arquivo | Mudança |
| --- | --- |
| `docker-compose.yml` | `name: lista-mercado` e `volumes.pgdata.name: lista-mercado_pgdata` |
| `CONTEXT.md` | Ambiente local sem o prefixo antigo |
| `HANDOFF.md` | Ambiente, validações e comandos sem o prefixo antigo |
| `TAREFAS.md` | Linha INFRA-2 e histórico |
| `.devSpecs/status.md` | Tarefa atual e progresso |
| `.devSpecs/history.md` | Entrada nova + ajuste da entrada INFRA-1 |
| `.devSpecs/tasks/CONTEXT.md` | Item novo na tabela |
| `.devSpecs/tasks/INFRA-1-nome-dos-containers.md` | Menções ao prefixo antigo generalizadas |
| `.devSpecs/tasks/INFRA-2-vestigios-do-nome.md` | Este arquivo |

## Critérios de aceite

- `docker compose ps` mostra `lista-mercado` e `lista-mercado-db`; projeto `lista-mercado`.
- `docker system df`/`docker volume ls`/`docker image ls`/`docker network ls` sem nenhum objeto com o prefixo antigo.
- `/health` 200 e dados preservados (5 famílias, 6 usuários, 15 itens, 5 compras, 21 `purchase_items`).
- Varredura pelo prefixo antigo vazia no conteúdo atual (incluindo arquivos novos, com `git grep --untracked`).
- Recursos de outros projetos intactos.

## Testes / validação

- `docker volume inspect` do volume novo; contagens via `psql`.
- `curl http://localhost:3001/health` e `GET /login`.
- `npm test` no container novo.
- Varredura `git grep --untracked -n -i` pelo prefixo antigo e `docker ps -a`, `docker volume ls`, `docker image ls`, `docker network ls`.

## Riscos

| Risco | Mitigação |
| --- | --- |
| Cópia do volume corromper o banco | db parado antes da cópia; validação por contagem e `/health`; volume antigo só apagado no fim |
| `container_name` fixo conflitar com containers do projeto antigo | `docker compose down` do projeto antigo antes de mudar o `name:` |
| Nome do volume mudar e o banco subir vazio | volume `lista-mercado_pgdata` criado e populado **antes** do `up` |
| Perder a imagem de build | imagem antiga só é removida após o build novo e a validação |

## Log de progresso

| Data | O que foi feito | Validação |
| --- | --- | --- |
| 2026-12-08 | Plano aprovado (B-full, sem reescrever commit) | — |
| 2026-12-08 | `docker compose down` removeu containers e rede; volume do banco mantido | `docker volume ls` com o volume antigo ainda presente |
| 2026-12-08 | Cópia do volume para `lista-mercado_pgdata` (23 entradas) e volume recriado via `docker compose create` para receber labels do Compose | `docker volume inspect` com labels `com.docker.compose.project=lista-mercado` |
| 2026-12-08 | `name: lista-mercado` + `volumes.pgdata.name`; `up -d --build` criou imagem `lista-mercado-app` e rede `lista-mercado_default` | `docker compose ps`; `up` sem aviso de volume externo |
| 2026-12-08 | Banco e app validados no volume novo | 5 famílias, 6 usuários, 15 itens, 5 compras, 21 `purchase_items`; `/health` 200; `/login` 200; `npm test` 43/43 |
| 2026-12-08 | Remoção dos objetos antigos e do volume anônimo órfão | 9,0 MB de volume e 0,9 MB de cache liberados; `docker volume ls`/`image ls`/`network ls` sem o prefixo antigo |
| 2026-12-08 | Docs reescritas e varredura final incluindo arquivos novos (`--untracked`); este arquivo ainda citava o prefixo e foi corrigido | Varredura final sem resultados no repositório |
| 2026-12-08 | Pasta no disco renomeada para `lista-mercado`; sessão migrada; containers recriados para o bind mount novo | Bind em `C:\Users\abili\Desktop\lista-mercado`; `/health` 200; contagens idênticas; volume anônimo antigo podado (4,5 MB) |
