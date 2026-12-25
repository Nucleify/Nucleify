#!/usr/bin/env bash
# Convert a product shell and run it self-contained (UI + /api on the same process).
#
# Usage:
#   .config/bash/dev-converted.sh web <next|solid|svelte|astro>
#   .config/bash/dev-converted.sh admin <next|solid|svelte|astro>
#
# Ports (override via env or make VAR=):
#   WEB_PORT / ADMIN_PORT — convert shell (defaults 7777 / 8888)
set -euo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd)"
# shellcheck disable=SC1091
source "$ROOT/.config/bash/load-root-env.sh"

PRODUCT="${1:-}"
TARGET="${2:-}"
case "$PRODUCT" in web|admin) ;; *)
  echo "Usage: $0 web|admin <next|solid|svelte|astro>" >&2
  exit 1
  ;;
esac
case "$TARGET" in next|solid|svelte|astro) ;; *)
  echo "Unsupported target: ${TARGET:-<empty>} (next|solid|svelte|astro)" >&2
  exit 1
  ;;
esac

WEB_PORT="${WEB_PORT:-7777}"
ADMIN_PORT="${ADMIN_PORT:-8888}"

if [[ "$PRODUCT" == "web" ]]; then
  SHELL_DIR="web_${TARGET}"
  SHELL_PORT="$WEB_PORT"
  PUBLIC_URL="http://127.0.0.1:${SHELL_PORT}"
else
  SHELL_DIR="admin_${TARGET}"
  SHELL_PORT="$ADMIN_PORT"
  PUBLIC_URL="http://127.0.0.1:${SHELL_PORT}"
fi

echo "convert: ${PRODUCT} → ${SHELL_DIR} (UI+API :${SHELL_PORT})"

# Convert can fail when public/favicon.ico is a symlink vs file mismatch.
rm -rf "$ROOT/${SHELL_DIR}/public/favicon.ico" 2>/dev/null || true

(
  cd "$ROOT"
  pnpm --dir "$ROOT/compiler" compiler -- convert "$PRODUCT" --target="$TARGET" --cwd="$ROOT"
  if [[ "$PRODUCT" == "web" ]]; then
    pnpm --dir "$ROOT/compiler" compiler -- build --app="$TARGET" --cwd="$ROOT"
  fi
)

(
  cd "$ROOT/${SHELL_DIR}"
  pnpm install --ignore-workspace --config.dangerouslyAllowAllBuilds=true
)

echo "Starting ${SHELL_DIR} on :${SHELL_PORT} (in-process /api gateway)"
cd "$ROOT/${SHELL_DIR}"
if [[ "$PRODUCT" == "web" ]]; then
  export WEB_PORT="$SHELL_PORT"
  export NUXT_PUBLIC_APP_URL="$PUBLIC_URL"
  export NUC_WEB_API_ORIGIN="$PUBLIC_URL"
else
  export ADMIN_PORT="$SHELL_PORT"
  export NUXT_PUBLIC_ADMIN_URL="$PUBLIC_URL"
  export NUC_API_ORIGIN="$PUBLIC_URL"
fi

exec pnpm run --ignore-workspace dev
