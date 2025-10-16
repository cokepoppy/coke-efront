#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")"/.. && pwd)"
PID_FILE="$ROOT_DIR/server/dev.pid"

if [ -f "$PID_FILE" ]; then
  PID="$(cat "$PID_FILE")"
  if kill -0 "$PID" 2>/dev/null; then
    echo "[server] Killing PID $PID"
    kill "$PID" || true
    sleep 1
  else
    echo "[server] Stale PID $PID (not running)"
  fi
  rm -f "$PID_FILE"
else
  echo "[server] No PID file at server/dev.pid"
fi

echo "[server] If still running on :3001, you can kill it manually."
exit 0

