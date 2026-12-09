# CONTEXT — .devSpecs/

## Objetivo

Planejamento vivo do projeto: qual tarefa está em andamento, o detalhe de cada fase e o histórico append-only de entregas, decisões e problemas. Não contém código de aplicação.

## O que cada arquivo faz

| Caminho | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `status.md` | Única fonte da tarefa em andamento: ID, progresso, subtarefa atual, bloqueios e próximo passo |
| `history.md` | Registro append-only: tipo, o que mudou, por quê, arquivos, validação, problemas/solução e commit |
| `tasks/` | Um arquivo por fase/feature (M8–M17), com objetivo, escopo, decisões, subtarefas, critérios, riscos e log |

## Regras

- Só existe **uma** tarefa em andamento por vez; o `status.md` aponta para ela.
- Toda fase/feature tem um arquivo em `tasks/` **antes** da implementação e linkado em `TAREFAS.md`.
- `history.md` é append-only: nunca reescrever entradas; correções entram como nova entrada.
- Correções documentais pontuais podem viver só no `history.md`; fases e features sempre ganham arquivo próprio.
- O detalhe fica em `tasks/`; `TAREFAS.md` só indexa e `HANDOFF.md` guarda o estado geral.

## Depende de / é usado por

- Depende de `AGENTS.md` (regras) e `TAREFAS.md` (índice).
- Usado em toda retomada: ler `status.md` e o arquivo da tarefa antes de alterar.

## Armadilhas

- Não duplicar em `status.md` o detalhe que pertence ao arquivo da tarefa.
- Não usar `history.md` como rascunho: cada entrada precisa de validação e commit.
- A tabela “Tarefas detalhadas (M8+)” do `TAREFAS.md` linka M8–M17; o detalhamento por subtarefa continua na tabela seguinte (“Detalhamento”).
