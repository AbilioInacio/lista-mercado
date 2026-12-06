# CONTEXT — skills/

## Objetivo

Guardar as skills **locais deste projeto** — instruções de trabalho versionadas junto do código, sem instalação global e sem dependência de runtime. A primeira será a skill de frontend/design mobile-first usada no M6.

## O que cada arquivo faz

| Caminho | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `frontend-mobile-first/` | (a criar no M6-1) `SKILL.md` + referências de design mobile-first, **paleta contextual** e tokens, com fonte e licença registradas |

## Regras

- Skill é documentação de apoio: não vira dependência do `package.json` nem código executado pelo app.
- Toda skill precisa registrar **origem, licença e data** da adoção.
- Vale só para este repositório; não copiar para configuração global.
- O redesign do M6 usa CSS puro + EJS, com JavaScript mínimo e opcional, respeitando o CSP (sem script inline).
- A **paleta** deve fazer sentido com o contexto (lista de mercado/família), ser justificada na skill e ficar centralizada em variáveis CSS `:root` (tokens semânticos) para troca fácil, com contraste WCAG AA.
- Ao adicionar ou mudar uma skill, atualizar este `CONTEXT.md`, o `TAREFAS.md` e o `HANDOFF.md`.

## Depende de / é usado por

- Depende de: nada.
- Usado por: o agente durante o M6 e por quem for revisar o redesign.

## Armadilhas

- Não colar uma skill inteira de terceiros sem verificar licença e sem adaptar à stack (EJS + CSS puro).
- Não transformar a skill em regra global do `AGENTS.md`; ela é específica do redesign deste projeto.
