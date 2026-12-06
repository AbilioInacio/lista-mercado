# CONTEXT — skills/frontend-mobile-first/references/

## Objetivo

Materiais de apoio da skill: auditoria do redesign, pesquisa e tokens da paleta, checklist adaptado e um script sem dependências para validar contraste WCAG AA.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `audit.md` | Auditoria do M6-2: método, achados por tela (overflow, alvos, fontes), plano detalhado e riscos |
| `palette.md` | Paletas candidatas, escolha contextual, tokens base/semânticos, tema escuro e tabela de contraste |
| `contrast-check.mjs` | Script Node sem dependências que calcula contraste e valida os pares da paleta |
| `web-interface-checklist.md` | Checklist adaptado das Web Interface Guidelines (Vercel Labs, MIT) para EJS/CSS puro |

## Convenções

- Documentos em PT-BR e em Markdown, exceto o script.
- A paleta é a fonte dos tokens usados em `src/public/css/app.css`; qualquer cor nova entra primeiro aqui.
- Rodar a validação com `node skills/frontend-mobile-first/references/contrast-check.mjs`.
- O checklist aponta para a fonte original; não copiar o original inteiro.

## Depende de / é usado por

- Depende de `NOTICE.md`/`LICENSE` da pasta-mãe para atribuição.
- Usado por `SKILL.md`, pelo CSS do app e pela documentação do M6 em `docs/m6/`.

## Armadilhas

- Se as cores do CSS mudarem, o `palette.md` e o script precisam ser atualizados juntos.
- O script não roda no navegador e não substitui a inspeção visual real.
