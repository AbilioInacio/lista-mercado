---
name: frontend-mobile-first
description: Auditar e redesenhar a interface do MVP Lista de Mercado (EJS + CSS puro) com abordagem mobile-first, acessível e paleta contextual de mercado/família.
metadata:
  version: "1.0.0"
  license: MIT
  base: Vercel Labs Web Interface Guidelines (MIT)
---

# Frontend mobile-first — Lista de Mercado

Skill **local deste projeto** para o redesign do M6. Não é dependência de runtime: é um guia de trabalho versionado junto do código.

## Quando usar

- Antes de criar ou alterar telas, componentes, CSS ou estados de interface.
- Ao auditar responsividade, acessibilidade (teclado, foco, contraste), formulários e alvos de toque.
- Ao revisar a paleta e os design tokens.

## Restrições do projeto (não negociar)

- **EJS renderizado no servidor + CSS puro**, sem framework, sem build step e sem TypeScript.
- JavaScript é opcional e progressivo: tudo precisa funcionar sem JS.
- CSP do `helmet`: nada de script inline; estilos em `public/css/app.css`.
- Interface e textos em **PT-BR**; dinheiro em **BRL**; datas em `America/Sao_Paulo`.
- Dinheiro é string/centavos na aplicação; nunca `float`.
- Cores centralizadas em variáveis `:root`; views não recebem cor hardcoded.
- Não adicionar dependência sem aprovação.

## Fluxo de redesign

1. **Auditar** todas as telas e estados (vazio, carregando, erro, sucesso) em 320 px, 360 px, 768 px e 1280 px.
2. **Definir tokens** em `:root`: paleta base → tokens semânticos → componentes. Ver `references/palette.md`.
3. **Refatorar de dentro para fora**: tipografia e espaçamento → layout e navegação → componentes (cards, listas, formulários, badges) → estados.
4. **Validar**: teclado (Tab/Shift+Tab/Enter), foco visível, contraste AA, zoom, alvos de toque, ausência de scroll horizontal, fluxo completo de compra.
5. **Documentar** decisões e atualizar `CONTEXT.md`, `TAREFAS.md` e `HANDOFF.md`.

## Mobile-first

- Projetar primeiro para **320 px**, em coluna única; ampliar com `min-width` (ex.: 480 px, 640 px, 900 px).
- Conteúdo primeiro: a ação principal de cada tela fica visível sem rolagem excessiva.
- Formulários: campos de 16 px (evita zoom no iOS), `inputmode` correto, labels sempre visíveis.
- Alvos de toque ≥ 44 px; links de ação com área generosa, sem “zonas mortas”.
- Navegação: topbar compacta, links claros, `aria-current` na seção atual.
- Tabelas/listas longas quebram linha; valores monetários com `tabular-nums`.

## Acessibilidade (mínimo)

- Skip link para `#conteudo`; hierarquia de headings correta.
- `:focus-visible` sempre visível, inclusive em botões coloridos.
- Contraste ≥ 4.5:1 para texto normal e ≥ 3:1 para texto grande/ícones.
- Não depender só de cor: situação (comprado/visto/pendente) sempre com texto.
- Erros junto ao campo e foco no primeiro erro; `aria-live` para flash.
- `prefers-reduced-motion` respeitado; sem `transition: all`.
- Botões repetidos com `aria-label` incluindo o nome do item/categoria.

## Paleta

A paleta contextual (mercado/família) e a tabela de contraste estão em
[`references/palette.md`](references/palette.md). Há temas **claro e escuro**
(automático por `prefers-color-scheme`). Regra: trocar cores **apenas** nos
tokens de `:root`; componentes usam tokens semânticos, nunca hex.

## Tema claro/escuro

- `<html data-theme="auto|light|dark">`; `auto` é o padrão.
- Preferência na sessão via `POST /tema` (CSRF, sem JS); o seletor fica no rodapé.
- O CSS escuro só redefine tokens; nenhum componente tem estilo “escuro” próprio.
- Validar contraste nos dois temas com `references/contrast-check.mjs`.

## Checklist de revisão

O checklist adaptado da Vercel está em
[`references/web-interface-checklist.md`](references/web-interface-checklist.md).
Use o formato `arquivo:linha` para registrar achados.

## Definição de pronto do redesign

- [ ] Nenhuma tela quebra entre 320 e 1280 px, sem scroll horizontal.
- [ ] Fluxos completos funcionam só com teclado e sem JavaScript.
- [ ] Contraste AA validado por script local.
- [ ] Paleta inteira em `:root`, com base + tokens semânticos.
- [ ] Estados vazio/erro/sucesso consistentes.
- [ ] Docs atualizados e screenshots das telas principais registrados.

## Fonte e licença

Baseado nas **Web Interface Guidelines** da Vercel Labs (MIT). Ver `NOTICE.md` e `LICENSE`.
