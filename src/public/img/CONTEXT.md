# CONTEXT — src/public/img/

## Objetivo

Assets visuais do PWA e da marca. Os PNGs são derivados do SVG; o manifest e o `head.ejs` dependem destes nomes.

## O que cada arquivo faz

| Arquivo | Papel |
| --- | --- |
| `CONTEXT.md` | Este arquivo |
| `icon.svg` | Fonte vetorial do ícone (sacola de compras) na cor da marca |
| `icon-192.png` | Ícone 192×192 do manifest e `apple-touch-icon` |
| `icon-512.png` | Ícone 512×512 do manifest (`purpose: any`) |
| `icon-maskable-512.png` | Ícone 512×512 maskable, com a sacola em ~80% (safe zone) |

## Convenções

- O SVG é a fonte; os PNGs são gerados a partir dele e versionados.
- Manter exatamente os nomes e tamanhos referenciados em `manifest.webmanifest` e `head.ejs`.
- Ícone maskable respeita a safe zone (conteúdo dentro de ~80%).

## Depende de / é usado por

- Usado por `src/public/manifest.webmanifest` e `src/views/partials/head.ejs`.
- Servido por `express.static` a partir de `src/public/`.

## Armadilhas

- Não editar os PNGs à mão; regenerar a partir do `icon.svg`.
- Renomear ou trocar dimensões quebra a instalação do PWA sem erro visível.
