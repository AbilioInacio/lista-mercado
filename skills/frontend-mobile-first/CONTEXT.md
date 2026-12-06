# CONTEXT — skills/frontend-mobile-first/

## Objetivo

Skill **local** de frontend/design mobile-first: orienta o redesign do app com EJS + CSS puro, acessibilidade e a paleta “Mercado da Família”. Não vira dependência de runtime.

## O que cada arquivo faz

| Caminho | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `SKILL.md` | Guia principal: restrições da stack, fluxo de redesign, acessibilidade e DoD |
| `NOTICE.md` | Origem, commit, adaptações e data da adoção (Web Interface Guidelines, Vercel Labs, MIT) |
| `LICENSE` | MIT (Vercel Labs + adaptações do projeto) |
| `references/` | Auditoria, paleta, script de contraste e checklist adaptado |

## Regras

- Vale só para este repositório; não copiar para configuração global.
- Toda skill registra origem, licença e data da adoção.
- CSS puro + EJS, JavaScript mínimo e opcional, respeitando o CSP (sem script inline).
- A paleta fica centralizada em variáveis `:root` e precisa passar em WCAG AA.
- Texto em PT-BR, com exemplos do próprio projeto (BRL, `family_id`, `data-confirm`).

## Depende de / é usado por

- Não depende de nada em runtime (o script de contraste usa só Node).
- Usada pelo agente nas fases de frontend (a partir do M6) e por quem revisa o design.

## Armadilhas

- Não colar skill de terceiros sem verificar licença e adaptar à stack.
- Não transformar a skill em regra global do `AGENTS.md`; ela é específica deste projeto.
- O checklist é um resumo adaptado, não substitui a fonte original citada em `NOTICE.md`.
