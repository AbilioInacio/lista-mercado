# CONTEXT — src/views/errors/

## Objetivo

Páginas de erro amigáveis e consistentes, alinhadas ao status HTTP retornado pelo middleware de erro.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `403.ejs` | Acesso negado (ex.: CSRF), com explicação e atalho para novo login |
| `404.ejs` | Não encontrado: mostra o caminho (rota inexistente) ou a mensagem do recurso |
| `409.ejs` | Conflito com o estado atual (ex.: compra já aberta), com mensagem do service |
| `429.ejs` | Muitas tentativas, com link para o login |
| `500.ejs` | Erro interno; detalhe só fora de produção |

## Convenções

- Todas usam `main#conteudo`, `partials/head` e `footer`; o 403 precisa de `csrfToken` no form.
- Mensagem específica > mensagem genérica; sempre com um link/ação de saída.
- Nada de stack trace ou detalhe interno em produção.
- O status HTTP é definido pela rota/middleware, não pela view.

## Depende de / é usado por

- Renderizadas por `src/middleware/error.js`, pelo CSRF e pelo rate-limit.
- Recebem `message`, `detail`, `path` e `csrfToken` conforme o caso.

## Armadilhas

- O CSRF define o token **antes** de renderizar o 403, senão o form de novo login quebra.
- Não vazar caminho absoluto nem dados de outra família na mensagem.
