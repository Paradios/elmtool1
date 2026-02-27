#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

"$ROOT_DIR/prepare_hostinger_drop.sh"

cd "$ROOT_DIR"
rm -f hostinger-drop.zip
(cd hostinger-drop && zip -rq ../hostinger-drop.zip .)

echo "Prepared: $ROOT_DIR/hostinger-drop.zip"
echo "Upload this zip to Hostinger File Manager, then extract inside public_html."
