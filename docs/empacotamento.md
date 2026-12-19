# Empacotamento — PC e Android offline

Data da preparação: 2026-12-19.

## Base

O cliente é HTML/CSS/JavaScript com assets locais. A mesma pasta `src/` alimenta:

- navegador/PWA, com `manifest.webmanifest` e `sw.js`;
- PC, via Electron (`electron/main.cjs`);
- Android, via Capacitor (`capacitor.config.json` e projeto `android/`).

Antes de empacotar, conferir:

```bash
python3 tools/verificar_pacote.py
```

Na preparação de 2026-12-19: cliente de 3,37 MiB, 151 assets dinâmicos esperados, nenhum faltando e nenhuma referência externa em `src`/`href`.

## Assets

Os PNG originais (153 elementos da última versão) ficam no Google Drive. Os WebP de runtime em `src/assets/` são gerados por:

```bash
python3 tools/preparar_assets.py
```

O script lê `../agora_cliente/assets_ultima_versao_20261218/assets` e a prancha oficial de medalhões em `../agora_arte/`, e escreve `src/assets/MANIFESTO_RUNTIME.csv` com tamanhos e SHA-256.

Como o conector do GitHub usado neste projeto só sobe arquivos de texto, os binários não vão para o repositório por esse caminho: código e docs no GitHub, originais e pacotes no Drive. Quem clonar o repositório precisa gerar os WebP com o script (a partir dos originais) ou baixar o pacote pronto do Drive.

## PC — Windows

```bash
npm install
npm run build:pc
```

- Saída em `dist/`: instalador NSIS e executável portable, x64.
- Electron embute o Chromium, então não depende de WebView2 nem de internet para instalar ou jogar.
- Custo: download grande (casa de cem MB) para um cliente de poucos MB.
- Sem assinatura de código nesta etapa: o SmartScreen pode alertar na primeira execução. Assinar exige certificado próprio.

Alternativa leve futura: Tauri, instalador de poucos MB usando o WebView do sistema, com a ressalva de baixar o WebView2 onde ele não existir.

## Android

```bash
npm install
npm run android:sync
npm run android:apk
```

- Saída: `android/app/build/outputs/apk/debug/app-debug.apk`.
- Instalável direto no aparelho (fonte desconhecida), offline depois de instalado.
- APK de debug serve para teste com convidados. Release assinado (AAB/APK com chave própria) e Play Store são etapa separada, com conta de desenvolvedor e custo próprios. Nada de loja foi inventado aqui.

## Limites honestos desta versão

- Progresso, coleção e deck personalizado ainda vivem só na sessão; fechar o aplicativo apaga. Save local persistente é pré-requisito do aplicativo final.
- O pacote congela o cliente de 2026-12-19; refinamentos de layout posteriores entram na próxima versão do pacote.
- Testar sempre com internet desligada: instalar, abrir, jogar um duelo, fechar e reabrir.

## Resultado da preparação de 2026-12-19

- PC portable gerado e verificado no disco: `Aagora-0.3.0-beta.1-win-x64-portable.exe` (95 MB, sem assinatura).
- Instalador NSIS não fechou neste ambiente Linux (Wine sem driver de janela); gerar no Windows ou pelo workflow `build-pc.yml`.
- Projeto Android Capacitor gerado e sincronizado com o cliente e os assets. O APK debug não fechou neste ambiente: o daemon do Gradle morreu por falta de memória da máquina compartilhada e o Java não atravessou o proxy para baixar dependências. Gerar com JDK 17 + Android SDK locais ou pelo workflow `build-android.yml`.
- Pacotes binários subidos ao Drive em `cliente_empacotado_20261219`: https://drive.google.com/drive/folders/1Yb_mJi881na9e4HMLsvuOPfldD8dxsmf
- Push de código/docs ao GitHub preparado (47 arquivos de texto), aguardando aprovação do cartão de escrita; não foi concluído nesta rodada.

## Atualização 0.3.0-beta.2 — velocidade/freeze (2026-12-19)

- Cliente exportado da versão atual com freeze de leitura de 3s no modo médio, três velocidades (rápido/médio/lento manual), respiro de layout e vídeo do tutorial direcionado em `src/assets/tutorial-direcionado.mp4`.
- Pacotes regenerados para testes: portable PC, web offline, projeto Android sincronizado e código.
- Verificação: `tools/verificar_pacote.py` sem assets faltando e sem referências externas; JS principal validado com `node --check`.

## Atualização 0.3.0-beta.3 — interação destravada e lateral limpa (2026-12-19)

- Cliente exportado da versão publicada com velocidade/freeze (rápido/médio 3s/lento manual), interação destravada (1 clique centraliza, 2 cliques janela lateral sem botões, arrastar ↑ lança, ↔ descarta virada, relógio de 30s com a máquina assumindo sem jogada) e lateral direita reorganizada sem sobreposição, mais minimalista.
- Vídeo do tutorial direcionado segue em `src/assets/tutorial-direcionado.mp4` (hash conferido contra o exportado).
- Executáveis para download: portable PC e APK Android debug gerados e verificados (assinatura do APK conferida com `apksigner verify`).
- O daemon do Gradle não sobe neste ambiente (socket localhost interceptado: `Could not receive a message from the daemon`), então o APK foi montado com as ferramentas do SDK via `tools/build_apk_manual.sh` (casca WebView mínima em `tools/android-manual/`, mesmo `src/`, sem plugins nativos). O projeto Capacitor em `android/` continua o build padrão; o workflow `build-android.yml` exige os WebP de runtime (não ficam no Git) gerados/baixados antes.
- Sem assinatura de release: portable pode disparar o SmartScreen e o APK pede permitir instalação de fonte desconhecida. Progresso ainda só na sessão.

- Pacote único de arquivamento/download (código + portable PC + APK Android, 142 MB, SHA-256 `73270c6b43c46ec9eb96b9f274bf683be30c6fee84bd09abbfaf739021ca2bdd`): https://drive.google.com/file/d/1RsEHujkAN6ufs-Kp5VDNpXLdTJbKLrSd/view?usp=drivesdk
- Git é só repositório de arquivamento do código em texto; binários e executáveis ficam no Drive. Os workflows em `.github/workflows/` estão no pacote de código, mas a integração do GitHub não tem permissão para subir arquivos de workflow (403), então eles não estão no repositório remoto.
