#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
SERVER_DIR="$ROOT_DIR/server"
BUILD_DIR="$SERVER_DIR/infra/build"

MODULES=(auth self-assessment cycle-org review-reporting notification)
NATIVE_PACKAGES=(argon2 @phc node-gyp-build)
REQUIRE_SHIM="import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);"

rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR"

for module in "${MODULES[@]}"; do
  module_dir="$BUILD_DIR/$module"

  (cd "$SERVER_DIR" && npx esbuild "src/modules/$module/lambda.js" \
    --bundle \
    --platform=node \
    --target=node24 \
    --format=esm \
    --outfile="infra/build/$module/index.mjs" \
    --external:argon2 \
    --banner:js="$REQUIRE_SHIM" \
    --log-level=warning)

  mkdir -p "$module_dir/node_modules"
  for package in "${NATIVE_PACKAGES[@]}"; do
    cp -R "$SERVER_DIR/node_modules/$package" "$module_dir/node_modules/"
  done

  mkdir -p "$module_dir/src/common/assets"
  cp "$SERVER_DIR/src/common/assets/reviewify-logo.png" "$module_dir/src/common/assets/"

  if command -v zip >/dev/null 2>&1; then
    (cd "$module_dir" && zip -qr "../$module.zip" .)
  else
    (cd "$module_dir" && /c/Windows/System32/tar.exe -a -cf "../$module.zip" *)
  fi
  echo "Built $module.zip ($(du -h "$BUILD_DIR/$module.zip" | cut -f1))"
done
