#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")"/.. && pwd)"
cd "$ROOT_DIR/client"

echo "[client] Using Node: $(node -v 2>/dev/null || echo 'not found')"
if ! command -v node >/dev/null 2>&1; then
  echo "[client] ERROR: node is not installed or not on PATH" >&2
  exit 1
fi

echo "[client] Installing deps…"
npm i --silent || true

# Stop existing dev
if [ -f dev.pid ] && kill -0 "$(cat dev.pid)" 2>/dev/null; then
  echo "[client] Stopping existing dev (PID $(cat dev.pid))…"
  kill "$(cat dev.pid)" || true
  sleep 1
fi

# Parse flags
FG=false
for arg in "$@"; do
  case "$arg" in
    --fg|--foreground|-f) FG=true ;;
  esac
done

if $FG; then
  echo "[client] Starting Vite dev in foreground (:5173)…"
  exec npm run dev -- --strictPort --port 5173
else
  echo "[client] Starting Vite dev on :5173 (background)…"
  nohup npm run dev -- --strictPort --port 5173 >/dev/null 2>dev.log &
  echo $! > dev.pid
  echo "[client] PID $(cat dev.pid). Logs: client/dev.log"

  # Probe
  echo -n "[client] Waiting for http://localhost:5173"
  for i in $(seq 1 40); do
    if curl -sI -x '' http://127.0.0.1:5173 >/dev/null 2>&1; then
      echo " — OK"
      exit 0
    fi
    echo -n "."
    sleep 0.25
  done
  echo " — WARN: not responding yet. Check client/dev.log" >&2
  exit 0
fi
