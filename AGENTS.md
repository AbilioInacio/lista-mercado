# Regras do projeto — Lista de Mercado (MVP)

> Este arquivo deve ser lido **antes de qualquer alteração** no repositório.
> Última atualização: 2026-12-06

## 0. Contexto rápido

- **Produto:** lista de compras compartilhada por família.
- **Stack:** Node.js + Express + EJS + PostgreSQL + Docker. SQL puro, sem ORM. Renderização no servidor (SSR), instalável como PWA.
- **Documentação viva:** `PLANO.md`, `TAREFAS.md`, `HANDOFF.md` e um `CONTEXT.md` em cada pasta (exceto `.git/` e `node_modules/`).
- **Planejamento e progresso:** `.devSpecs/` com `status.md` (tarefa em andamento), `history.md` (histórico append-only) e `tasks/` (detalhe por fase).
- **Idioma:** interface e documentação em PT-BR. Moeda BRL.

## 1. Antes de alterar (obrigatório)

1.1 Ler, nesta ordem: `AGENTS.md` → `HANDOFF.md` → `.devSpecs/status.md` → arquivo da tarefa em andamento em `.devSpecs/tasks/` → `TAREFAS.md` → `CONTEXT.md` da raiz → `CONTEXT.md` da(s) pasta(s) afetada(s).
1.2 Apresentar o plano da mudança (arquivos, o que muda, riscos) e **perguntar explicitamente se pode iniciar ou se o usuário quer ajustar algo**, aguardando a resposta. Só depois da autorização, registrar o plano em `.devSpecs/tasks/` e apontar no `.devSpecs/status.md` antes de implementar.
1.3 Em qualquer dúvida sobre requisito, nome, regra ou escopo: **perguntar**. Nunca assumir.
1.4 Ao final de qualquer bloco de perguntas de alinhamento, fazer uma **pergunta final** perguntando se há algo mais a informar ou ajustar antes de seguir.

## 2. Durante a alteração

2.1 Fazer a menor mudança que resolve o problema.
2.2 Não alterar arquivos fora do escopo aprovado.
2.3 Seguir os padrões da seção 4 e a arquitetura da seção 6.

## 3. Depois da alteração (obrigatório, na mesma entrega)

3.1 Garantir que **toda** pasta alterada tenha `CONTEXT.md` atualizado (arquivos, funções, dependências); se não existir, **criar** na mesma entrega.
3.2 Se a estrutura de pastas mudar, atualizar também o `CONTEXT.md` da raiz.
3.3 Atualizar o arquivo da tarefa em `.devSpecs/tasks/`: checklist, log de progresso e status.
3.4 Atualizar `.devSpecs/status.md`: tarefa atual, progresso, bloqueios e próximo passo.
3.5 Atualizar `.devSpecs/history.md`: nova entrada append-only com o que mudou, por quê, validação e problemas/solução.
3.6 Atualizar `TAREFAS.md`: descrição da etapa e status.
3.7 Atualizar `HANDOFF.md`: o que foi feito, decisões, pendências e próximo passo.
3.8 Granularidade do `CONTEXT.md`: **toda** pasta do projeto (exceto `.git/` e `node_modules/`) tem o seu, inclusive subpastas como `src/views/items/` e `src/public/css/`. Toda pasta nova nasce com o arquivo; não existe exceção de "pasta-folha".

## 4. Padrões de código

- SQL puro com parâmetros posicionais (`$1`, `$2`). **Proibido** interpolar entrada do usuário.
- Toda consulta de dados da família filtra por `family_id` do usuário logado.
- Dinheiro: `numeric(10,2)` no banco; tratar como string/centavos na aplicação. **Nunca** `float`.
- Quantidade: `numeric(10,3)`.
- Senhas: `bcryptjs` (custo 12).
- Sessão em cookie `httpOnly`, `sameSite=lax`, `secure` em produção.
- Datas: `timestamptz` no banco; exibição em `America/Sao_Paulo`.
- Nomes de arquivo: `kebab-case`. Tabelas/colunas: `snake_case`. JavaScript: `camelCase`.
- Sem ORM, sem TypeScript no MVP.
- Nenhuma dependência nova sem aprovação.

## 5. Definição de pronto (DoD)

Uma tarefa só pode ir para `✅ Concluído` quando:

- [ ] o código funciona no fluxo real (não só no caminho feliz);
- [ ] o `CONTEXT.md` de **todas** as pastas afetadas foi criado/atualizado;
- [ ] o arquivo da tarefa em `.devSpecs/tasks/` e o `.devSpecs/status.md` foram atualizados;
- [ ] o `.devSpecs/history.md` recebeu uma entrada;
- [ ] o `TAREFAS.md` foi atualizado;
- [ ] o `HANDOFF.md` foi atualizado;
- [ ] não há segredos commitados e o `.env.example` está atualizado se houver variável nova.

## 6. Arquitetura e camadas

```
route (HTTP) → service (regra de negócio) → model (entidade + validação) → repository (SQL) → PostgreSQL
```

- `routes/` não contém regra de negócio nem SQL.
- `services/` não conhece `req`/`res`; recebe dados simples.
- `models/` não conhece banco; só valida e normaliza.
- `repositories/` é o **único** lugar com SQL.
- `views/` só renderiza; sem lógica além de formatação.

## 7. Status de tarefas

| Símbolo | Significado  |
| ------- | ------------ |
| ⬜      | Pendente     |
| 🔄      | Em andamento |
| ✅      | Concluído    |
| ⛔      | Bloqueado    |

## 8. Comandos

| Objetivo | Comando |
| --- | --- |
| Subir app + banco | `docker compose up --build -d` |
| Ver logs do app | `docker compose logs -f app` |
| Rodar migrations | `docker compose exec app npm run db:migrate` |
| Rodar local (fora do Docker) | `npm install && npm run dev` (exige `.env` e Postgres em `localhost:5434`) |
| Checar saúde | `curl http://localhost:3001/health` |
| Derrubar | `docker compose down` (dados persistem no volume `pgdata`) |

Portas: app em **3001** no host (3000 já ocupada), Postgres em **5434** no host. Dentro da rede Docker o app fala com `db:5432`.

## 9. Git

- Branch principal: `main`. No MVP, trabalhar direto nela; features maiores podem usar branch curta.
- Identidade local do repositório: `Abílio Inácio <181597487+AbilioInacio@users.noreply.github.com>`.
- Conventional Commits em PT-BR, imperativo: `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`.
- Um commit por entrega validada, sempre **depois** de atualizar `CONTEXT.md`, `TAREFAS.md`, `HANDOFF.md`, o arquivo da tarefa, `.devSpecs/status.md` e `.devSpecs/history.md`, e **somente após autorização explícita do usuário**.
- **Ao concluir cada bloco de tarefas (M0, M1, M2...), propor um commit** com a mensagem `feat:`/`chore:` correspondente à fase; o commit só é criado depois que o usuário autorizar.
- Nunca commitar `.env`, `node_modules/` ou dumps de banco.
- **Nenhum commit sem autorização:** antes de commitar, executar `git status` e `git diff --staged`, apresentar os dois e a mensagem proposta ao usuário, e aguardar uma resposta explícita de autorização.
- Push só quando o usuário pedir; **nunca** `force-push` na `main`.

## 10. Estratégia de arquivos e planejamento

### 10.1 Fontes de verdade

| Arquivo | Papel |
| --- | --- |
| `TAREFAS.md` | Índice de fases, status e links. **Não** duplica o detalhe da tarefa. |
| `.devSpecs/tasks/<ID>-<slug>.md` | Detalhe da tarefa: objetivo, escopo, decisões, subtarefas, arquivos, critérios de aceite, testes, riscos e log de progresso. |
| `.devSpecs/status.md` | **Única** fonte da tarefa em andamento e do progresso. |
| `.devSpecs/history.md` | Log **append-only** de entregas, problemas e soluções. |
| `HANDOFF.md` | Estado do projeto, decisões, pendências e próximo passo. |

### 10.2 Planejamento obrigatório

- Todo planejamento de fase/feature deve ser dividido em **um arquivo por fase** em `.devSpecs/tasks/`.
- O arquivo deve existir e estar linkado em `TAREFAS.md` **antes** do início da implementação.
- O `status.md` deve apontar para a tarefa atual **antes** de codar.
- Planejamento discutido apenas no chat não é fonte de verdade; o que vale é o arquivo.
- Nome em kebab-case: `M8-meu-carrinho.md`, `M9-comparacao.md`.
- Cada arquivo deve conter, no mínimo: objetivo, escopo, decisões, subtarefas em checklist, arquivos afetados, critérios de aceite, testes, riscos e log de progresso.
- Correções documentais pontuais podem ser registradas apenas no `history.md`; fases e features sempre ganham arquivo próprio.

### 10.3 Durante a execução

- Marcar a subtarefa em andamento no `status.md` e no arquivo da tarefa.
- Registrar no log de progresso o que foi feito e qual validação foi executada.
- Atualizar o `status.md` a cada bloco concluído.
- Só existe **uma** tarefa em andamento por vez.

### 10.4 Na conclusão

- Marcar a tarefa como ✅ no arquivo e em `TAREFAS.md`.
- Atualizar o `status.md` para a próxima tarefa (ou para “nenhuma”).
- Adicionar entrada no `history.md` com o que mudou, por quê, validação, problemas/solução e commit.
- Atualizar o `HANDOFF.md` e os `CONTEXT.md` afetados.
- Fazer o commit da entrega.
