# Àagora — Cliente

Cliente jogável do Àagora, empacotado para rodar offline no PC e no Android a partir do mesmo código web.

Demo liberado: **BR-1964, Oposição, Frente Nacional e Frente Popular**, mais o **deck master padrão**. Só Brasília/esfera federal jogável; os demais locais seguem como conceito.

## Download — 0.3.0-beta.4 (2026-12-19)

**Pacote único (código + portable PC + APK Android): https://drive.google.com/file/d/10R9KebuRrPCDtKk0K3q1emcp92QJHp8T/view?usp=drivesdk**

Pasta com todos os pacotes: https://drive.google.com/drive/folders/1Yb_mJi881na9e4HMLsvuOPfldD8dxsmf

- PC Windows portable (offline, sem instalar): https://drive.google.com/file/d/1Cflr78Gq7wxoXsRLkV3Fp3HITwdTrqWk/view?usp=drivesdk
- Android APK debug (offline depois de instalar): https://drive.google.com/file/d/1fROC_9xA_aOlqQeXArWPhI6eF6vv50jB/view?usp=drivesdk
- Web offline (zip): https://drive.google.com/file/d/1Dfs3fFHG-ZRjL6yLhAj_JmbOTMjyyJz7/view?usp=drivesdk
- Código completo (zip, arquivamento): https://drive.google.com/file/d/1tsVyFrgEO8FSpHdDhY2QkOXnk3YfJRVM/view?usp=drivesdk
- Projeto Android sincronizado (zip): https://drive.google.com/file/d/1dZ1IjInUCe9uq3Ynv5kDjCOBshue1I6a/view?usp=drivesdk
- LEIA-ME e hashes SHA-256 na mesma pasta.

Sem assinatura de release: o SmartScreen pode pedir confirmação no PC e o Android pede permitir fonte desconhecida. Progresso ainda vive só na sessão.

## O que tem aqui

- `src/index.html` — cliente atual (telas, mesa, dinâmica e dados dos 133 cards do demo).
- `src/assets/` — WebP em baixa gerados dos arquivos reais: 80 cartas dos 4 decks, 53 master, 4 capas, 4 medalhões, 4 folhas de peças e 6 versos.
- `electron/main.cjs` — casca desktop (Electron): janela própria, sem navegador.
- `capacitor.config.json` + `android/` — casca Android (Capacitor/WebView), mesmo cliente.
- `tools/preparar_assets.py` — regenera os WebP de runtime a partir dos PNG originais do workspace/Drive.
- `tools/verificar_pacote.py` — confere se todos os assets dinâmicos existem e se não há referência externa.
- `docs/` — dinâmica atual, organograma e empacotamento.

Os PNG originais e os pacotes binários ficam no Google Drive, na pasta oficial do projeto. Este repositório guarda código e documentação em texto; os WebP de runtime são gerados pelo script de assets.

## Rodar no navegador (desenvolvimento)

```bash
npm run web
# abrir http://localhost:4173
```

## PC (Windows)

```bash
npm install
npm run build:pc
```

Gera em `dist/` o instalador NSIS e a versão portable. O Electron embute o Chromium: baixou, instalou, jogou, sem depender de runtime externo. O instalador ainda não é assinado, então o Windows SmartScreen pode pedir confirmação na primeira abertura.

## Android

```bash
npm install
npm run android:sync
npm run android:apk
```

Gera o APK de debug em `android/app/build/outputs/apk/debug/`. Sem Gradle no ambiente, `bash tools/build_apk_manual.sh` monta o APK com as ferramentas do SDK (casca WebView mínima, mesmo `src/`). Para instalar fora da Play Store, o Android pede permitir instalação de fonte desconhecida. APK de release assinado e publicação em loja são etapa separada, com chave e conta próprias.

## Offline

Depois de instalado, o aplicativo não precisa de internet: cliente e assets vão dentro do pacote. Na versão web servida por HTTP, o service worker (`src/sw.js`) guarda o cliente e os assets visitados para reabrir offline.

Progresso, coleção e deck ainda vivem só na sessão nesta versão; save persistente no aparelho é o próximo passo antes de chamar de aplicativo final.

## Dinâmica resumida

- Você é o analista político: não clica nas peças; joga cards para ordenar a atmosfera e as peças respondem pelos traços e pelo formato.
- Deck jogável de 40 cartas: mescla de 2 decks de 20, respeitando o antagonismo histórico.
- Mão inicial de 5; quem começa compra 1 e vai a 6.
- Todo turno: master vira, Apoio da isonomia, descarte virado com efeito do cenário, draw, escolha da carta e movimento.
- Apoio é o recurso padrão para tudo e também a vida: +1 a cada virada de turno e a cada descarte (custo − 1, nunca zero).
- Fases do pleito se repetem a cada pleito, com grau de carta 1→5 até Ditador × Luta Armada; vitória precisa estar demonstrada no placar.
- Relógio de 30s por turno: não movimentar perde a vez.

Detalhes em `docs/dinamica-atual.md` e `docs/empacotamento.md`.
