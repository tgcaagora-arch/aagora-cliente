# Àagora — organograma do cliente

```text
Home (motion, links)
├─ JOGAR
│  ├─ Tutorial (simulação guiada + treino direcionado, mesma mesa do jogo)
│  ├─ Duelo (mapa → lobby: facção, mescla de 2 decks, escalação → mesa)
│  └─ Ranqueado (conceito; libera após etapa do mundo)
├─ Explorar (mundo aberto; só Brasília jogável no demo)
└─ Coleção (decks, cartas dos 4 decks habilitadas, master desabilitadas, estatísticas)
```

## Código

- `src/index.html` — cliente web único atual: telas, mesa 17×10, dinâmica, dados dos cards.
- `src/assets/` — WebP de runtime gerados dos arquivos reais (ver `tools/preparar_assets.py`).
- `electron/` — casca desktop.
- `android/` — casca Android (Capacitor).
- `tools/` — geração de assets e verificação do pacote.
- `docs/` — dinâmica, organograma e empacotamento.
- `assets/` — inventário e manifesto dos 153 elementos originais (binários no Drive).

Objetos nomeados pelo domínio do jogo: Faccao, Campeao, Carta, CartaMestre, Peca, Cenario, Rodada, Ordem, CondicaoVitoria. Sem enfeite não funcional.
