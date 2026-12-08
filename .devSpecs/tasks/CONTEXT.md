# CONTEXT — .devSpecs/tasks/

## Objetivo

Guardar **um arquivo por fase/feature** com o planejamento detalhado e o log de progresso. É a fonte de verdade do escopo de cada tarefa; o `status.md` só aponta para o arquivo da vez.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `M8-meu-carrinho.md` | Carrinho em lote, preço unitário, total previsto, filtros e rodapé fixo |
| `M9-comparacao.md` | Comparador de 2 a 6 ofertas por R$/kg, R$/L e R$/un, com rendimento |
| `M10-carrinho-rapido.md` | Carrinho compacto: filtros retráteis, adicionar produto, ✓, chips, setinhas e unidade por compra |
| `M11-calculadora-simples.md` | Duas fichas A × B, cálculo de economia e substituição da UI de 6 linhas |
| `M12-precos-e-embalagem.md` | Preço sem abrir compra, mercados, marca e embalagem |
| `M13-comparacao-produto.md` | Visão de decisão por marca × mercado × embalagem × tipo × período |
| `INFRA-1-nome-dos-containers.md` | `container_name` `lista-mercado`/`lista-mercado-db` e limpeza restrita ao projeto |
| `INFRA-2-vestigios-do-nome.md` | `name: lista-mercado`, migração do volume por cópia e remoção dos objetos antigos |

## Convenções

- Nome em kebab-case: `<ID>-<slug>.md` (ex.: `M11-calculadora-simples.md`).
- Cada arquivo traz, no mínimo: objetivo, escopo, decisões, subtarefas em checklist, arquivos afetados, critérios de aceite, testes, riscos e log de progresso.
- Status com a legenda do projeto: ⬜ pendente, 🔄 em andamento, ✅ concluído, ⛔ bloqueado.
- Antes de implementar, o arquivo precisa existir, estar linkado em `TAREFAS.md` e apontado no `status.md`.
- Ao concluir, marcar o checklist e registrar o log; o resumo vai para `history.md` e `HANDOFF.md`.

## Depende de / é usado por

- Depende de `AGENTS.md` (seção 10) e da pasta-mãe `.devSpecs/`.
- Usado pelo `status.md`, por `TAREFAS.md` e pelo agente durante a execução.

## Armadilhas

- Não começar a codar antes de o arquivo estar aprovado e apontado no `status.md`.
- Não duplicar aqui o progresso resumido do `status.md`; o detalhe fica no log de progresso.
- A tabela “Tarefas detalhadas (M8+)” do `TAREFAS.md` lista só M8/M9; o detalhamento de M10–M13 está na tabela “Detalhamento”.
