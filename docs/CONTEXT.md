# CONTEXT — docs/

## Objetivo

Guardar documentação de apoio que não é regra nem código: decisões arquiteturais (ADRs), diagramas e notas de pesquisa. A subpasta `m6/` tem `CONTEXT.md` próprio.

## O que cada arquivo faz

| Arquivo | Papel |
| ------- | ----- |
| `CONTEXT.md` | Este arquivo |
| `m6/` | Registro do redesign mobile-first: README com paleta, tema, decisões e screenshots |

Planejado:

| Arquivo (a criar) | Papel |
| ----------------- | ----- |
| `adr-0001-stack.md` | Registro da decisão de stack (Express + EJS + Postgres + Docker) |
| `adr-0002-modelo-de-compra.md` | Registro da decisão de compra como entidade e item como entidade persistente |

## Responsabilidades

- Documentar **por que** uma decisão foi tomada, não **como** o código funciona (isso é papel dos `CONTEXT.md` das pastas de código).
- Um ADR por decisão relevante, numerado e imutável (mudanças geram novo ADR).

## Convenções

- Nome: `adr-XXXX-titulo-curto.md`.
- Estrutura: Contexto → Decisão → Consequências.
- Idioma: PT-BR.

## Depende de / é usado por

- Referenciado por `AGENTS.md` e `HANDOFF.md` quando uma decisão precisa de justificativa longa.

## Armadilhas

- Não duplicar o `PLANO.md` aqui; o plano descreve o produto, os ADRs descrevem o histórico de decisões.
