#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT_DIR="${1:-$ROOT_DIR/netlify-drop}"
ENV_FILE="$ROOT_DIR/.env.local"

required=("index.html" "app.js" "styles.css" "_redirects")
for file in "${required[@]}"; do
  if [[ ! -f "$ROOT_DIR/$file" ]]; then
    echo "Missing required file: $file" >&2
    exit 1
  fi
done

rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"

cp "$ROOT_DIR/index.html" "$OUT_DIR/index.html"
cp "$ROOT_DIR/app.js" "$OUT_DIR/app.js"
cp "$ROOT_DIR/styles.css" "$OUT_DIR/styles.css"
cp "$ROOT_DIR/_redirects" "$OUT_DIR/_redirects"

# Optional minister dashboard bundle
if [[ -f "$ROOT_DIR/minister.html" ]]; then
  for file in minister.css minister.js; do
    if [[ ! -f "$ROOT_DIR/$file" ]]; then
      echo "Missing required file for minister dashboard: $file" >&2
      exit 1
    fi
  done
  cp "$ROOT_DIR/minister.html" "$OUT_DIR/minister.html"
  cp "$ROOT_DIR/minister.css" "$OUT_DIR/minister.css"
  cp "$ROOT_DIR/minister.js" "$OUT_DIR/minister.js"
fi

# Build runtime config from env when available, fallback to existing config.js.
if [[ -f "$ENV_FILE" ]]; then
  set -a
  # shellcheck source=/dev/null
  source "$ENV_FILE"
  set +a
fi

if [[ -n "${SUPABASE_URL:-}" && -n "${SUPABASE_ANON_KEY:-}" ]]; then
  cat > "$OUT_DIR/config.js" <<CFG
window.SUPABASE_CONFIG = {
    url: "${SUPABASE_URL}",
    anonKey: "${SUPABASE_ANON_KEY}"
};
CFG
elif [[ -f "$ROOT_DIR/config.js" ]]; then
  cp "$ROOT_DIR/config.js" "$OUT_DIR/config.js"
else
  echo "Missing config. Provide SUPABASE_URL and SUPABASE_ANON_KEY or add config.js." >&2
  exit 1
fi

cat > "$OUT_DIR/README.txt" <<'TXT'
This folder is Netlify Drop-ready.
Only static runtime files are included.
No .env or database migration files are included.
TXT

echo "Prepared Netlify Drop folder: $OUT_DIR"
echo "Contents:"
ls -1 "$OUT_DIR"
