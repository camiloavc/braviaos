#!/usr/bin/env bash
set -euo pipefail

umask 077
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TOOLS="${BRAVIA_TOOLS:-$ROOT/tools}"
APP="$ROOT/android-app/app/src/main"
BUILD="$(mktemp -d "$ROOT/android-app/build.XXXXXXXX")"

export JAVA_HOME="$TOOLS/jdk/Contents/Home"
export PATH="$JAVA_HOME/bin:$PATH"

SDK="$TOOLS/android-sdk"
ANDROID_JAR="$SDK/platforms/android-31/android.jar"
BT="$SDK/build-tools/34.0.0"


mkdir -p "$BUILD/res_compiled" "$BUILD/gen" "$BUILD/classes" "$BUILD/dex"

echo "1/6 Compiling resources..."
"$BT/aapt2" compile --dir "$APP/res" -o "$BUILD/res_compiled/resources.zip"

VER_CODE=$(sed -n 's/.*android:versionCode="\([0-9]*\)".*/\1/p' "$APP/AndroidManifest.xml" | head -n1)
VER_NAME=$(sed -n 's/.*android:versionName="\([^"]*\)".*/\1/p' "$APP/AndroidManifest.xml" | head -n1)

echo "2/6 Linking manifest, resources, and sRGB art assets (v${VER_NAME} / ${VER_CODE})..."
"$BT/aapt2" link \
  -I "$ANDROID_JAR" \
  --manifest "$APP/AndroidManifest.xml" \
  -A "$APP/assets" \
  --java "$BUILD/gen" \
  --min-sdk-version 26 \
  --target-sdk-version 31 \
  --version-code "${VER_CODE:-46}" \
  --version-name "${VER_NAME:-31.6}" \
  -o "$BUILD/unaligned.apk" \
  "$BUILD/res_compiled/resources.zip"

echo "3/6 Compiling Java sources..."
javac -source 11 -target 11 \
  -classpath "$ANDROID_JAR" \
  -d "$BUILD/classes" \
  $(find "$APP/java" "$BUILD/gen" -name "*.java")

echo "4/6 Converting bytecode to DEX..."
"$BT/d8" --release --min-api 26 --lib "$ANDROID_JAR" \
  --output "$BUILD/dex" \
  $(find "$BUILD/classes" -name "*.class")

echo "5/6 Packing and aligning APK..."
cp "$BUILD/unaligned.apk" "$BUILD/packed.apk"
(cd "$BUILD/dex" && zip -q -u "$BUILD/packed.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$BUILD/packed.apk" "$BUILD/aligned.apk"

echo '6/6 Signing'
python3 "$ROOT/scripts/sign.py" "$TOOLS" "$BUILD/aligned.apk" "$BUILD/BraviaOS.apk"
"$BT/apksigner" verify --print-certs "$BUILD/BraviaOS.apk" | head -n 3
cp "$BUILD/BraviaOS.apk" "$ROOT/BraviaOS-30.apk"
"$BT/aapt2" dump badging "$ROOT/BraviaOS-30.apk" | sed -n '1p'
