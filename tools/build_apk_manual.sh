#!/usr/bin/env bash
# Gera APK debug de teste com as ferramentas do Android SDK (aapt2/javac/d8),
# sem Gradle. Motivo: o daemon do Gradle não sobe em alguns ambientes
# (socket localhost interceptado). O projeto Capacitor em android/ continua
# sendo o build padrão; este APK usa uma casca WebView mínima com o mesmo src/.
# Uso: ANDROID_SDK_ROOT=/caminho/sdk bash tools/build_apk_manual.sh [versao]
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VERSION="${1:-0.3.0-beta.3}"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$ROOT/.android-sdk}}"
BT="$SDK/build-tools/35.0.0"
JAR="$SDK/platforms/android-35/android.jar"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/res" "$WORK/classes" "$WORK/dex" "$WORK/assets/public"
cp -r "$ROOT/tools/android-manual/res/values" "$WORK/res/"
cp -r "$ROOT/android/app/src/main/res/mipmap-"* "$WORK/res/"
cp "$ROOT/android/app/src/main/res/values/ic_launcher_background.xml" "$WORK/res/values/"
mkdir -p "$WORK/res/drawable-v24"
cp "$ROOT/android/app/src/main/res/drawable-v24/ic_launcher_foreground.xml" "$WORK/res/drawable-v24/"
cp -r "$ROOT/src/." "$WORK/assets/public/"
rm -rf "$WORK/assets/public/game" "$WORK/assets/public/telas"
"$BT/aapt2" compile --dir "$WORK/res" -o "$WORK/res.zip"
"$BT/aapt2" link -o "$WORK/base.apk" -I "$JAR" \
  --manifest "$ROOT/tools/android-manual/AndroidManifest.xml" \
  --version-code 3 --version-name "$VERSION" \
  -0 mp4 -0 webp -0 jpg "$WORK/res.zip"
javac -encoding UTF-8 -cp "$JAR" -d "$WORK/classes" "$ROOT/tools/android-manual/MainActivity.java"
"$BT/d8" --lib "$JAR" --output "$WORK/dex" "$WORK/classes/br/com/aagora/cliente/MainActivity.class"
cp "$WORK/base.apk" "$WORK/unsigned.apk"
(cd "$WORK/dex" && zip -q "$WORK/unsigned.apk" classes.dex)
(cd "$WORK" && zip -qr -0 "$WORK/unsigned.apk" assets)
"$BT/zipalign" -f 4 "$WORK/unsigned.apk" "$WORK/aligned.apk"
if [ ! -f "$ROOT/dist/debug.keystore" ]; then
  keytool -genkeypair -keystore "$ROOT/dist/debug.keystore" -storepass android \
    -keypass android -alias androiddebugkey -keyalg RSA -keysize 2048 \
    -validity 10000 -dname "CN=Android Debug,O=Android,C=US" >/dev/null 2>&1
fi
mkdir -p "$ROOT/dist"
"$BT/apksigner" sign --ks "$ROOT/dist/debug.keystore" --ks-pass pass:android \
  --key-pass pass:android --out "$ROOT/dist/Aagora-$VERSION-android-debug.apk" \
  "$WORK/aligned.apk"
"$BT/apksigner" verify --verbose "$ROOT/dist/Aagora-$VERSION-android-debug.apk"
"$BT/aapt" dump badging "$ROOT/dist/Aagora-$VERSION-android-debug.apk" | head -n 5
ls -lh "$ROOT/dist/Aagora-$VERSION-android-debug.apk"
