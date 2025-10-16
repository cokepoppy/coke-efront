#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")"/.. && pwd)"
cd "$ROOT_DIR/server"

echo "[server] Using Node: $(node -v 2>/dev/null || echo 'not found')"
if ! command -v node >/dev/null 2>&1; then
  echo "[server] ERROR: node is not installed or not on PATH" >&2
  exit 1
fi

# Ensure .env exists (points to local Dockerized MySQL by default)
if [ ! -f .env ]; then
  cp -f .env.example .env
  echo "[server] Wrote default .env from .env.example"
fi

echo "[server] Installing deps…"
npm i --silent

# Parse flags
FG=false
INIT=false
SEED=false
for arg in "$@"; do
  case "$arg" in
    --fg|--foreground|-f) FG=true ;;
    --init) INIT=true ;;
    --seed) SEED=true ;;
    --reset) INIT=true; SEED=true ;;
  esac
done

# Optional initialization/seed
if $INIT; then
  echo "[server] Running DB schema init…"
  npm run --silent init || true
fi
if $SEED; then
  echo "[server] Seeding sample data…"
  npm run --silent seed || true
fi

if $FG; then
  echo "[server] Starting dev in foreground (nodemon)…"
  exec npm run dev
else
  # Stop existing dev
  if [ -f dev.pid ] && kill -0 "$(cat dev.pid)" 2>/dev/null; then
    echo "[server] Stopping existing dev (PID $(cat dev.pid))…"
    kill "$(cat dev.pid)" || true
    sleep 1
  fi
  echo "[server] Starting dev (nodemon, background)…"
  nohup npm run dev >/dev/null 2>dev.log &
  echo $! > dev.pid
  echo "[server] PID $(cat dev.pid). Logs: server/dev.log"
  # Health check
  echo -n "[server] Waiting for /api/health"
  for i in $(seq 1 40); do
    if curl -sSf -x '' http://127.0.0.1:3001/api/health >/dev/null 2>&1; then
      echo " — OK"
      exit 0
    fi
    echo -n "."
    sleep 0.25
  done
  echo " — WARN: not responding yet. Check server/dev.log" >&2
  exit 0
fi
