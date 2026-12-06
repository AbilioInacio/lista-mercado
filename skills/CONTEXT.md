# CONTEXT — skills/

## Objetivo

Guardar as skills **locais deste projeto** — instruções de trabalho versionadas junto do código, sem instalação global e sem dependência de runtime. A primeira é a skill de frontend/design mobile-first usada no M6. A pasta `frontend-mobile-first/` e sua subpasta `references/` têm `CONTEXT.md` próprio.

## O que cada arquivo faz

| Caminho | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `frontend-mobile-first/SKILL.md` | Guia mobile-first do projeto: restrições (EJS/CSS puro/CSP), fluxo de redesign, acessibilidade e DoD |
| `frontend-mobile-first/references/audit.md` | Auditoria do M6-2: método, achados priorizados por tela e plano detalhado do redesign |
| `frontend-mobile-first/references/palette.md` | Pesquisa das paletas candidatas, escolha contextual (mercado/família), tokens base, tema escuro e tabelas de contraste |
| `frontend-mobile-first/references/contrast-check.mjs` | Script sem dependência que valida os pares da paleta (WCAG AA) |
| `frontend-mobile-first/references/web-interface-checklist.md` | Checklist adaptado das Web Interface Guidelines (Vercel Labs, MIT) para EJS/CSS puro |
| `frontend-mobile-first/NOTICE.md` | Origem, commit, adaptações e data da adoção |
| `frontend-mobile-first/LICENSE` | MIT (Vercel Labs + adaptações do projeto) |

## Regras

- Skill é documentação de apoio: não vira dependência do `package.json` nem código executado pelo app.
- Toda skill precisa registrar **origem, licença e data** da adoção.
- Vale só para este repositório; não copiar para configuração global.
- O redesign do M6 usa CSS puro + EJS, com JavaScript mínimo e opcional, respeitando o CSP (sem script inline).
- A **paleta** deve fazer sentido com o contexto (lista de mercado/família), ser justificada na skill e ficar centralizada em variáveis CSS `:root` (tokens semânticos) para troca fácil, com contraste WCAG AA.
- A skill está em PT-BR e usa valores de exemplo do próprio projeto (BRL, `family_id`, `data-confirm`).
- Para validar a paleta: `node skills/frontend-mobile-first/references/contrast-check.mjs`.

## Depende de / é usado por

- Depende de: nada (o script usa apenas Node).
- Usado por: o agente durante o M6 e por quem for revisar o redesign.

## Armadilhas

- Não colar uma skill inteira de terceiros sem verificar licença e sem adaptar à stack (EJS + CSS puro).
- Não transformar a skill em regra global do `AGENTS.md`; ela é específica do redesign deste projeto.
- O checklist é um resumo adaptado, não substitui a fonte original citada em `NOTICE.md`.
