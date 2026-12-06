# STATUS — tarefa em andamento

> Última atualização: 2026-12-06
> Regra: apenas **uma** tarefa em andamento. Ao concluir, aponte para a próxima.

## Tarefa atual

| Campo | Valor |
| --- | --- |
| ID | M13 |
| Nome | Comparação do produto (marca/mercado/embalagem) |
| Arquivo | [tasks/M13-comparacao-produto.md](tasks/M13-comparacao-produto.md) |
| Status | ✅ M12 concluída; M13 aguardando autorização |
| Progresso | M12 8/8 |
| Subtarefa atual | — |
| Bloqueios | Nenhum |
| Próximo passo | Iniciar M13-1 (consulta de variantes e normalização) após autorização |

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
- [x] M8-1 … M8-6 — Meu carrinho
- [x] M9-1 … M9-5 — Comparação

## Fila

| Ordem | ID | Tarefa | Arquivo | Status |
| --- | --- | --- | --- | --- |
| 1 | M10 | Carrinho rápido e compacto | [tasks/M10-carrinho-rapido.md](tasks/M10-carrinho-rapido.md) | ✅ Concluído |
| 2 | M11 | Calculadora simples de comparação (A × B) | [tasks/M11-calculadora-simples.md](tasks/M11-calculadora-simples.md) | ✅ Concluído |
| 3 | M12 | Preços vistos, mercados, marca e embalagem | [tasks/M12-precos-e-embalagem.md](tasks/M12-precos-e-embalagem.md) | ✅ Concluído |
| 4 | M13 | Comparação do produto (marca/mercado/embalagem) | [tasks/M13-comparacao-produto.md](tasks/M13-comparacao-produto.md) | ⬜ Pendente |

## Observações

- A estratégia de arquivos foi formalizada no `AGENTS.md` (DOC-3): todo novo planejamento de fase/feature vira um arquivo em `tasks/` antes da implementação.
- DOC-4 (2026-12-06): `CONTEXT.md` passou a existir em todas as pastas; o `AGENTS.md` ganhou a pergunta final de alinhamento (§1.4) e a autorização antes de iniciar plano/código (§1.2).
- O histórico detalhado de alterações fica em [history.md](history.md).
- O estado geral do projeto continua em [HANDOFF.md](../HANDOFF.md).
- O índice de fases continua em [TAREFAS.md](../TAREFAS.md).
