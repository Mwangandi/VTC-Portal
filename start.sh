#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# VTC Portal – start script
# Starts the NestJS API (port 3000) and the React dev server (port 5173).
# Press Ctrl+C to stop both.
# ─────────────────────────────────────────────────────────────────────────────

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NEST_DIR="$SCRIPT_DIR/vtc-nest"
REACT_DIR="$SCRIPT_DIR/vtc-react"

# ── Colour helpers ────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'
info()    { echo -e "${CYAN}[VTC]${NC} $*"; }
success() { echo -e "${GREEN}[VTC]${NC} $*"; }
warn()    { echo -e "${YELLOW}[VTC]${NC} $*"; }
error()   { echo -e "${RED}[VTC]${NC} $*"; }

# ── Prefixed log lines ────────────────────────────────────────────────────────
pipe_prefix() {
  local prefix="$1" color="$2"
  while IFS= read -r line; do
    echo -e "${color}[${prefix}]${NC} ${line}"
  done
}

# ── Dependency check ──────────────────────────────────────────────────────────
check_deps() {
  for cmd in node npm; do
    if ! command -v "$cmd" &>/dev/null; then
      error "'$cmd' not found. Install Node.js (>=18) and npm first."
      exit 1
    fi
  done
  info "Node $(node -v) / npm $(npm -v)"
}

# ── Install node_modules if missing ──────────────────────────────────────────
install_if_needed() {
  local dir="$1" name="$2"
  if [[ ! -d "$dir/node_modules" ]]; then
    warn "$name: node_modules missing — running npm install..."
    (cd "$dir" && npm install)
  fi
}

# ── Trap Ctrl+C to kill both background processes ────────────────────────────
cleanup() {
  echo ""
  info "Stopping servers..."
  [[ -n "${NEST_PID:-}" ]] && kill "$NEST_PID" 2>/dev/null || true
  [[ -n "${REACT_PID:-}" ]] && kill "$REACT_PID" 2>/dev/null || true
  wait 2>/dev/null || true
  success "All servers stopped."
}
trap cleanup INT TERM

# ── Main ──────────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   Taita Taveta County – VTC Portal           ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════╝${NC}"
echo ""

check_deps
install_if_needed "$NEST_DIR" "vtc-nest"
install_if_needed "$REACT_DIR" "vtc-react"

info "Starting NestJS API  →  http://localhost:3000"
(cd "$NEST_DIR" && npm run start:dev 2>&1) | pipe_prefix "API " '\033[0;34m' &
NEST_PID=$!

info "Starting React app   →  http://localhost:5173"
(cd "$REACT_DIR" && npm run dev 2>&1) | pipe_prefix "UI  " '\033[0;35m' &
REACT_PID=$!

echo ""
success "Both servers are starting. Press Ctrl+C to stop."
echo ""

wait
