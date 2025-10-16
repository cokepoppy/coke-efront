#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")"/.. && pwd)"
PID_FILE="$ROOT_DIR/client/dev.pid"

if [ -f "$PID_FILE" ]; then
  PID="$(cat "$PID_FILE")"
  if kill -0 "$PID" 2>/dev/null; then
    echo "[client] Killing PID $PID"
    kill "$PID" || true
    sleep 1
  else
    echo "[client] Stale PID $PID (not running)"
  fi
  rm -f "$PID_FILE"
else
  echo "[client] No PID file at client/dev.pid"
fi

echo "[client] If still running on :5173, you can kill it manually."
exit 0

