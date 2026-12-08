# INFRA-1 — Nome dos containers (`lista-mercado`)

| Campo | Valor |
| --- | --- |
| Fase | INFRA-1 |
| Status | ✅ Concluído |
| Responsável | Agente |
| Atualizado em | 2026-12-08 |
| Painel | [status.md](../status.md) |
| Depende de | MVP fechado (M0–M13) |

## Objetivo

Dar nomes previsíveis aos containers do projeto. Antes o Compose derivava o prefixo do nome da pasta (ex.: `<pasta>-app-1` / `<pasta>-db-1`). Com `container_name`, o app passa a ser **`lista-mercado`** e o banco **`lista-mercado-db`**.

## Decisões

- **Opção A** escolhida pelo usuário: `container_name` explícito nos dois serviços.
- O **projeto Compose** continua com o nome derivado da pasta nesta etapa; imagem, rede e volume mantêm os nomes de então — assim o banco e os dados **não mudam**. O rename completo do projeto ficou para a INFRA-2.
- Nada de `name:` no topo do arquivo (opção B descartada): evitaria criar um volume `lista-mercado_pgdata` vazio.
- **Limpeza:** só o lixo gerado por este projeto. Volumes/containers/imagens de outros projetos da máquina (`sistemalima`, `infra`/`acta_opus`, `achei-minha-casa`, `gcc:latest`) **não** são tocados.
- Sem dependências novas.

## Escopo

**Entra**

- `container_name` em `app` e `db` no `docker-compose.yml`.
- Recriar os containers e validar nomes, health e dados.
- Remover volumes anônimos órfãos e cache de build gerados por este projeto.

**Não entra**

- Renomear o projeto Compose, a imagem, a rede ou o volume.
- Migrar/recriar banco ou dados.
- Limpar recursos de outros projetos.

## Subtarefas

- [x] Registrar a tarefa e apontar no `status.md`
- [x] `container_name` em `app` e `db` no `docker-compose.yml`
- [x] `docker compose down` + `up -d` para recriar com os nomes novos
- [x] Validar `docker compose ps`, `/health` e integridade dos dados
- [x] Limpar lixo do projeto (volumes anônimos órfãos e cache de build)
- [x] Atualizar `CONTEXT.md`, `HANDOFF.md`, `TAREFAS.md`, `status.md` e `history.md`
- [x] Commit da entrega

## Arquivos afetados

| Arquivo | Mudança |
| --- | --- |
| `docker-compose.yml` | `container_name: lista-mercado` (app) e `container_name: lista-mercado-db` (db) |
| `CONTEXT.md` | Menciona os nomes dos containers no ambiente local e o compose no fluxo |
| `HANDOFF.md` | Ambiente/comandos com os novos nomes |
| `TAREFAS.md` | Linha INFRA-1 e histórico de atualizações |
| `.devSpecs/status.md` | Tarefa atual e progresso |
| `.devSpecs/history.md` | Entrada append-only da entrega |
| `.devSpecs/tasks/CONTEXT.md` | Item novo na tabela de arquivos |
| `.devSpecs/tasks/INFRA-1-nome-dos-containers.md` | Este arquivo |

## Critérios de aceite

- `docker compose ps` mostra `lista-mercado` e `lista-mercado-db`.
- `GET /health` responde `{"status":"ok","db":"ok"}` em http://localhost:3001/health.
- O banco continua no mesmo volume nomeado, com a mesma contagem de famílias/itens/compras de antes do rename.
- Nenhum volume anônimo órfão do projeto sobra após o `up`.
- Recursos de outros projetos intactos.

## Testes / validação

- `docker compose ps` e `docker inspect` dos nomes.
- `curl http://localhost:3001/health`.
- Contagem de linhas em `families`, `users`, `items` e `purchases` antes e depois.
- `docker volume ls -f dangling=true` e `docker system df` antes e depois da limpeza.

## Riscos

| Risco | Mitigação |
| --- | --- |
| Trocar o nome do projeto e o Compose criar volume novo (banco vazio) | Opção A mantém o projeto; `name:` não é usado |
| `docker compose down` remover o volume do banco | `down` sem `-v`; volume nomeado `pgdata` é preservado |
| Volume anônimo antigo de `node_modules` virar lixo | `docker volume prune` depois do `up` (o novo volume anônimo é recriado e fica ativo) |
| Apagar dado de outro projeto | Limpeza restrita a anônimos órfãos e cache de build |

## Log de progresso

| Data | O que foi feito | Validação |
| --- | --- | --- |
| 2026-12-08 | Inventário do Docker da máquina e plano aprovado (opção A, limpeza só do projeto) | Inventário de volumes/containers/imagens via `docker system df -v` |
| 2026-12-08 | `container_name: lista-mercado` (app) e `lista-mercado-db` (db); `docker compose up -d` recriou os containers | `docker compose ps` → `lista-mercado` e `lista-mercado-db`; `db` healthy |
| 2026-12-08 | Dados conferidos antes/depois no volume do banco | 5 famílias, 6 usuários, 15 itens, 5 compras, 21 `purchase_items` — idênticos; `/health` 200 (`db: ok`) |
| 2026-12-08 | Limpeza restrita ao projeto: volume anônimo órfão + cache de build | `docker volume prune` 4,26 MB e `docker builder prune` 46,62 MB; `docker volume ls -f dangling=true` vazio; volumes de outros projetos intactos |
| 2026-12-08 | `npm test` dentro do container renomeado | 43/43 testes; contadores globais restaurados |
