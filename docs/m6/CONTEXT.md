# CONTEXT — docs/m6/

## Objetivo

Registro visual e de decisões do redesign mobile-first da fase M6: paleta, tema claro/escuro, navegação e screenshots de referência. Não é regra nem código.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `README.md` | Direção “Mercado da Família”, tokens principais, tema, navegação, tabela de screenshots, validação e limitações |
| `home-light.jpeg` | Lista no tema claro |
| `home-dark.jpeg` | Lista no tema escuro com o menu aberto |
| `compra-dark.jpeg` | Checklist/carrinho no tema escuro |
| `precos-light.jpeg` | Histórico de preços no tema claro |

## Convenções

- Nome dos screenshots: `<tela>-<tema>.jpeg`, viewport de referência ~608 px.
- O `README.md` é o índice: toda imagem precisa estar referenciada nele.
- A fonte da paleta e dos contrastes continua sendo `skills/frontend-mobile-first/references/palette.md`.
- Ao mudar a interface, atualizar os screenshots e a seção de validação/limitações.

## Depende de / é usado por

- Depende da skill em `skills/frontend-mobile-first/`.
- Referenciado por `HANDOFF.md`, `TAREFAS.md` e pelo histórico do M6.

## Armadilhas

- Screenshots desatualizados dão impressão falsa de conformidade; não são teste automatizado.
- Não mover os arquivos sem atualizar os links relativos do `README.md`.
