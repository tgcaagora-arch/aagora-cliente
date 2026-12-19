# Àagora — Assets da última versão do cliente (2026-12-18)

Elementos gráficos reais usados na última versão do cliente
(`aagora-teste-vs-computador`), organizados por domínio. Demo com os
4 decks lançados — BR-1964, Oposição, Frente Nacional e Frente Popular —
mais o deck master padrão. Cards prontos sem alteração; a capa da
Oposição é a variação aprovada por Felipe em 2026-12-18.

## Estrutura

- `cartas/br-1964/` — 20 cartas
- `cartas/oposicao/` — 20 cartas
- `cartas/frente-nacional/` — 20 cartas
- `cartas/frente-popular/` — 20 cartas
- `cartas/master/` — 53 master cards (Eventos, Escândalos, Reviravoltas,
  Desenvolvimentos e Ações; só biblioteca/aprendizado, sempre desabilitadas)
- `capas/` — 4 capas só-arte dos decks liberados (Oposição na variação aprovada)
- `versos/` — 6 versos de baralho
- `tabuleiro/` — tapete de duelo 10×10, arte sem grade, verso 16×10 e arte pura
- `icones/` — medalhões oficiais das facções aprovados por Felipe
- `pecas/` — folhas de peças dos 4 decks liberados
- `splashes/` — splash piloto do Manifesto da Oposição
- `MANIFESTO.csv` — inventário completo: arquivo, categoria, origem no
  workspace, tamanho e SHA-256 de cada elemento (153 arquivos)

## Onde estão os binários

Os PNG originais (cerca de 536 MB no total) estão na pasta oficial do
Google Drive, em `assets_ultima_versao_20261218/`, em pacotes por domínio,
e organizados localmente em
`workspace/agora_cliente/assets_ultima_versao_20261218/assets/`.
O conector do GitHub só aceita arquivos de texto UTF-8 no push, então
neste repositório ficam este inventário e o `MANIFESTO.csv` com os hashes
para conferência; os binários não foram corrompidos nem convertidos.
