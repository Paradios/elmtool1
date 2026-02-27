#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
"$ROOT_DIR/_infrastructure/scripts/prepare_hostinger_drop.sh" "${1:-$ROOT_DIR/hostinger-drop}"
