#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
OUT_DIR="${1:-$PROJECT_ROOT/hostinger-drop}"
ENV_FILE="${PROJECT_ROOT}/.env.local"

required=("index.html" "app.js" "styles.css" "minister.html" "minister.css" "minister.js")
for file in "${required[@]}"; do
  if [[ ! -f "$PROJECT_ROOT/$file" ]]; then
    echo "Missing required runtime file: $file" >&2
    exit 1
  fi
done

rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR/minister"

# Main app runtime files
cp "$PROJECT_ROOT/index.html" "$OUT_DIR/index.html"
cp "$PROJECT_ROOT/app.js" "$OUT_DIR/app.js"
cp "$PROJECT_ROOT/styles.css" "$OUT_DIR/styles.css"

# Minister route as directory to support /minister/ on Hostinger static hosting
cp "$PROJECT_ROOT/minister.html" "$OUT_DIR/minister/index.html"
cp "$PROJECT_ROOT/minister.css" "$OUT_DIR/minister/minister.css"
cp "$PROJECT_ROOT/minister.js" "$OUT_DIR/minister/minister.js"

# Build runtime config from env when available, fallback to existing config.js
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
elif [[ -f "$PROJECT_ROOT/config.js" ]]; then
  cp "$PROJECT_ROOT/config.js" "$OUT_DIR/config.js"
else
  echo "Missing config. Provide SUPABASE_URL and SUPABASE_ANON_KEY or add config.js." >&2
  exit 1
fi

# Minister page uses relative paths (config.js, minister.js), so keep a local copy.
cp "$OUT_DIR/config.js" "$OUT_DIR/minister/config.js"

# Apache/Hostinger rewrite rules
cat > "$OUT_DIR/.htaccess" <<'HTACCESS'
Options -Indexes
DirectoryIndex index.html

RewriteEngine On
RewriteRule ^minister$ /minister/ [R=301,L]
RewriteRule ^minister\.html$ /minister/ [R=301,L]
HTACCESS

echo "Prepared Hostinger deploy folder: $OUT_DIR"
echo "Upload ONLY the contents of this folder to public_html."
echo "Contents:"
find "$OUT_DIR" -maxdepth 2 -type f | sed "s|$OUT_DIR/||" | sort
