# STATUS — tarefa em andamento

> Última atualização: 2026-12-09
> Regra: apenas **uma** tarefa em andamento. Ao concluir, aponte para a próxima.

## Tarefa atual

| Campo | Valor |
| --- | --- |
| ID | M14 |
| Nome | Design system 2.0 e navegação |
| Arquivo | [tasks/M14-design-system-e-navegacao.md](tasks/M14-design-system-e-navegacao.md) |
| Status | 🔄 Em andamento (plano aprovado; implementação não iniciada) |
| Progresso | 0/5 |
| Subtarefa atual | M14-1 — Auditoria formal e inventário |
| Bloqueios | Nenhum |
| Próximo passo | Executar a M14-1 e registrar os achados no arquivo da tarefa |

## Checklist rápido

- [x] M10-1 — Migration 004 e unidade por compra
- [x] M10-2 — Modelo, serviço e rotas
- [x] M10-3 — Views
- [x] M10-4 — CSS
- [x] M10-5 — JS progressivo
- [x] M10-6 — Testes, validação, docs e commit
- [x] M11-1 — Unidades de comprimento (`m`/`cm`) e migration 005
- [x] M11-2 … M11-6 — Calculadora A × B
- [x] M12-1 — Migration 006, backfill, snapshots e view `item_price_history`
- [x] M12-2 — Modelos de produto, marca, embalagem, mercado e observação
- [x] M12-3 — Repositórios de itens, compras, mercados, observações, histórico e sugestões
- [x] M12-4 — Services/rotas de item com preço, observação manual e sugestões
- [x] M12-5 — Views de produto/marca/embalagem, datalist e formulário de preço
- [x] M12-6 — JS de autocomplete, embalagem e mercado
- [x] M12-7 — Normalização por conteúdo no histórico e no prefill da calculadora
- [x] M12-8 — Testes, validação, documentação e commit
- [x] M13-1 — Consulta de variantes, normalização e melhor oferta por base
- [x] M13-2 — Serviço/rota com filtros e agrupamento
- [x] M13-3 — View/filtros da comparação do produto
- [x] M13-4 — CSS e acessibilidade da tabela
- [x] M13-5 — Testes, validação, documentação e commit
- [x] M8-1 … M8-6 — Meu carrinho
- [x] M9-1 … M9-5 — Comparação
- [ ] M14-1 — Auditoria formal e inventário (próxima)
- [ ] M14-2 — Tokens v2
- [ ] M14-3 — Shell e navegação
- [ ] M14-4 — Componentes e layout
- [ ] M14-5 — Limpeza, validação, docs e commit

## Fila

| Ordem | ID | Tarefa | Arquivo | Status |
| --- | --- | --- | --- | --- |
| 1 | M14 | Design system 2.0 e navegação | [tasks/M14-design-system-e-navegacao.md](tasks/M14-design-system-e-navegacao.md) | 🔄 Em andamento |
| 2 | M15 | Lista de compras e carrinho | [tasks/M15-lista-e-carrinho.md](tasks/M15-lista-e-carrinho.md) | ⬜ Pendente |
| 3 | M16 | Preços, comparação e histórico | [tasks/M16-precos-comparacao-historico.md](tasks/M16-precos-comparacao-historico.md) | ⬜ Pendente |
| 4 | M17 | Conta, família, estados e validação | [tasks/M17-conta-estados-e-validacao.md](tasks/M17-conta-estados-e-validacao.md) | ⬜ Pendente |

> As fases M8–M13 e as INFRA-1/INFRA-2 estão concluídas e continuam indexadas no [TAREFAS.md](../TAREFAS.md).

## Observações

- 2026-12-09: redesign e melhorias de UX planejados em **M14–M17**, a partir de inspeção do app com a conta demo (lista, carrinho, histórico e preços, temas claro e escuro). Nenhum código foi alterado nesta etapa.
- A M14 começa pela auditoria formal; as fases seguintes podem ter detalhes ajustados após os achados da M14-1, sempre com registro no arquivo da tarefa.
- A estratégia de arquivos foi formalizada no `AGENTS.md` (DOC-3): todo novo planejamento de fase/feature vira um arquivo em `tasks/` antes da implementação.
- DOC-4 (2026-12-06): `CONTEXT.md` passou a existir em todas as pastas; o `AGENTS.md` ganhou a pergunta final de alinhamento (§1.4) e a autorização antes de iniciar plano/código (§1.2).
- O histórico detalhado de alterações fica em [history.md](history.md).
- O estado geral do projeto continua em [HANDOFF.md](../HANDOFF.md).
- O índice de fases continua em [TAREFAS.md](../TAREFAS.md).
