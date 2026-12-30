# Portfólio: Alexandre Martins

Site com a minha apresentação profissional, em português e inglês.

**No ar:** https://xandemartinsc.pages.dev/

## O que tem

| Endereço | Conteúdo |
|---|---|
| `/` | Página antiga para clientes (o trabalho para clientes agora fica em [xmlabdev.com](https://xmlabdev.com), o site da XM Lab) |
| `/carreira/` | Apresentação de carreira em português |
| `/carreira/en/` | Mesma apresentação em inglês |
| `/projetos/<nome>/` | Páginas de projetos: alto-giro, dedetimax, doce-forno, lume-vidros, mi-au, movelaria-tauari (com versão em inglês em `/en/`), papel-prosa |

Os currículos em PDF (português e inglês) estão na raiz.

## Como funciona

Site estático: HTML, CSS e JavaScript, sem framework. A página inicial usa Three.js para o exemplo em 3D (empacotado com esbuild em `site.js`); quem não tem 3D ou prefere menos movimento vê a mesma página, plana. As regras de segurança e cache ficam em `_headers`. Publicado no Cloudflare Pages.

## Como foi feito

Feito com o Claude Code. Eu defini o conteúdo, a estrutura e as duas línguas, e testo cada mudança antes de publicar.
