# CONTEXT — src/views/auth/

## Objetivo

Telas de entrada na conta: login e registro. Só apresentação; a validação e as regras ficam no model/service de auth.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `login.ejs` | Formulário de login (e-mail + senha), mensagens de erro e link para registrar |
| `registro.ejs` | Formulário de registro (nome, e-mail, senha, confirmação) e link para login |

## Convenções

- Seguem a composição padrão: `partials/head` + `nav` + `main#conteudo` + `partials/flash` + `footer`.
- Todo POST inclui `_csrf`.
- Campos preservam o valor digitado em caso de erro; o primeiro campo inválido recebe `autofocus`.
- Escapar dados com `<%= %>`; nunca montar HTML com entrada do usuário.
- Links entre login e registro são relativos.

## Depende de / é usado por

- Renderizadas por `src/routes/auth.routes.js`.
- Recebem `values`, `errors`, `csrfToken` e `title` via `res.render`.

## Armadilhas

- Não exibir qual credencial está errada no login (mensagem genérica).
- Senha nunca é reenviada ao template após erro; só o e-mail/nome.
