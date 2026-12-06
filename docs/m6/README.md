# Redesign mobile-first — M6

Registro visual e de decisões do redesign da interface (fase M6). A skill usada está em
[`skills/frontend-mobile-first/`](../../skills/frontend-mobile-first/) e a auditoria em
[`references/audit.md`](../../skills/frontend-mobile-first/references/audit.md).

## Direção

**“Mercado da Família”**: papel de feira + hortifruti. Fundo areia quente, superfícies
claras, verde-folha para ações e terracota como acento raro. Cantos médios, sombras suaves
e bordas tintadas. Sem framework, build step ou JavaScript obrigatório.

| Token | Claro | Escuro |
| --- | --- | --- |
| Fundo | `#FBF8F1` | `#0E1712` |
| Superfície | `#FFFFFF` | `#1B241E` |
| Texto | `#18221C` | `#F2F0E9` |
| Texto secundário | `#56655C` | `#A9B5AC` |
| Primário | `#1F6B4A` | `#6FC79B` |
| Acento | `#B84A1F` | `#E8895F` |

A paleta completa (base + semânticos + prioridades) e as 22 checagens de contraste estão
em [`references/palette.md`](../../skills/frontend-mobile-first/references/palette.md).
Tudo é definido em `:root`; os componentes usam apenas `--color-*`.

## Tema claro/escuro

- Seletor **Auto / Claro / Escuro** no menu (mobile) e no rodapé (desktop); funciona sem JS.
- Preferência na sessão via `POST /tema` (CSRF + redirect interno seguro).
- `auto` segue `prefers-color-scheme`; `data-theme` no `<html>` e `theme-color` por tema.
- A preferência é mantida ao entrar/criar conta; logout volta para `auto`.

## Navegação e layout

- Topbar de ~56 px com marca e menu à direita.
- No mobile (<640 px), o menu hambúrguer abre um painel com Lista, Histórico, Categorias,
  Família, **Tema** (Auto/Claro/Escuro) e Sair; os links têm 48 px e o tema 44 px.
- A partir de 640 px, os links voltam para a topbar e o tema fica no rodapé.
- O menu fecha ao clicar fora ou com **Esc** (JS progressivo); sem JS, o `<details>` funciona.
- Checklist com situação em segmented control de 44 px, quantidade/preço em duas colunas
  e observação recolhida.

## Screenshots (viewport ~608 px)

| Lista — claro | Lista — escuro (menu aberto) |
| --- | --- |
| ![Lista no tema claro](home-light.jpeg) | ![Lista no tema escuro com o menu aberto](home-dark.jpeg) |

| Compra — escuro | Preços — claro |
| --- | --- |
| ![Checklist no tema escuro](compra-dark.jpeg) | ![Histórico de preços no tema claro](precos-light.jpeg) |

## Validação

- `npm test`: 16/16; fluxo completo HTTP (registro → item → compra → histórico → preços →
  reativação → tema): 29/29.
- Contraste: 22/22 pares ≥ 4.5:1; tema: 14/14 verificações.
- Lighthouse 100 em acessibilidade, boas práticas e SEO (lista, compra e preços).
- Sem overflow nas 8 páginas medidas; 320 px verificado forçando o `body` a 320.
- Teclado: skip link, menu (Enter/Esc), `<details>` com Enter e radios com setas; foco visível de 3 px.

**Limitação:** o navegador embutido não permite redimensionar para 360/768/1280; essas
larguras foram avaliadas por `min-content` e regras de CSS. O tema escuro segue o sistema
no modo `auto`.
