# Àagora Play — portal público

Portal estático (HTML/CSS/JS puro) de **aagoraplay.com.br**: home, os 4 jogos
(Duelo, Autochess, Age Agora, Virada), Universo, Comunidade e Baixar.
SEO: title/meta/OG/canonical por página, `sitemap.xml`, `robots.txt`.
Search Console/Analytics/Ads: placeholders comentados no `<head>` — colar os IDs
reais quando as contas existirem. Ilustrações reais do projeto (capas dos 4 decks
liberados + tapete) embutidas em baixa resolução em `assets/imagens.js`.

## Hospedagem (fase 1): GitHub Pages

Branch `gh-pages` do repo público `tgcaagora-arch/aagora-cliente`, portal na raiz
da branch, arquivo `CNAME` com `aagoraplay.com.br`. (O app do GitHub não cria
repo novo; a branch isola o portal sem tocar na `main`.)

Alternativa documentada: Cloudflare Pages (conectar o mesmo repo, build vazio,
output `/`; domínio customizado no painel da Cloudflare). Migrar depois é trocar
o DNS, o portal não muda.

## DNS no Registro.br (passo manual do Felipe)

Painel do Registro.br → domínio → DNS → editar zona. Registros exatos
(valores oficiais do GitHub Pages):

| Tipo | Nome | Valor |
|---|---|---|
| A | @ (ou vazio) | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |
| CNAME | www | tgcaagora-arch.github.io |

Depois, no GitHub: repo `aagora-cliente` → Settings → Pages → Source: branch
`gh-pages`, pasta `/ (root)` → Custom domain `aagoraplay.com.br` → Save; quando
o DNS check passar, marcar Enforce HTTPS.
Propagação: até 24h.

## Subdomínios planejados (serviços futuros)

Portal limpo na raiz; cada serviço ganha seu subdomínio quando existir de verdade
(criar o DNS antes só gera erro 404 — criar junto com o serviço):

| Subdomínio | Serviço | DNS quando ativar |
|---|---|---|
| jogar.aagoraplay.com.br | cliente web / entrada dos jogos | CNAME → destino do serviço |
| comunidade.aagoraplay.com.br | rede social (feed/perfis) | CNAME → destino do serviço |
| universo.aagoraplay.com.br | exploração do planeta | CNAME → destino do serviço |
| contas.aagoraplay.com.br | login/cadastro | CNAME → destino do serviço |
| atualizacoes.aagoraplay.com.br | manifest/pacotes do cliente | CNAME → destino do serviço |

Enquanto isso, as seções vivem no portal: `/duelo/`, `/autochess/`, `/age-agora/`,
`/virada/`, `/universo/`, `/comunidade/`, `/baixar/`.

## Download e og:image (2026-12-21)

Página `/baixar/` com botão real para o Àagora Agora 0.1 (Windows, ~142 MB)
no Google Drive, compartilhado como qualquer pessoa com o link pode ler.
`assets/og-aagora-play.jpg` (1200×630, tapete real) é a og:image de todas as
páginas; o conector GitHub só empurra texto UTF-8, então o JPG binário precisa
ser subido uma vez pela interface web do GitHub (branch `gh-pages`, pasta
`assets/`) ou por push Git local autenticado — até lá o og:image aponta para
arquivo ainda ausente no Pages.
