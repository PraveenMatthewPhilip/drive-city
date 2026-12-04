#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_LOG="$(mktemp -t drive-city-backend)"
FRONTEND_LOG="$(mktemp -t drive-city-frontend)"

kill_servers() {
  # Kill the npm wrappers first, then the actual server processes —
  # tsx watch would respawn its child if only the listener were killed.
  pkill -f "$ROOT/server/node_modules/.bin/tsx" 2>/dev/null || true
  pkill -f "$ROOT/node_modules/.bin/vite" 2>/dev/null || true
  lsof -ti tcp:3001 | xargs kill -9 2>/dev/null || true
  lsof -ti tcp:5173 | xargs kill -9 2>/dev/null || true
}

if [[ "${1:-}" == "stop" ]]; then
  kill_servers
  echo "Stopped servers on ports 3001 and 5173."
  exit 0
fi

(cd "$ROOT/server" && npm run dev) >"$BACKEND_LOG" 2>&1 &
BACKEND_PID=$!

(cd "$ROOT" && npm run dev) >"$FRONTEND_LOG" 2>&1 &
FRONTEND_PID=$!

cleanup() {
  trap - INT TERM
  echo ""
  echo "Shutting down servers..."
  kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
  kill_servers
  rm -f "$BACKEND_LOG" "$FRONTEND_LOG"
  exit 0
}

trap cleanup INT TERM

echo "Backend:  http://localhost:3001"
echo "Frontend: http://localhost:5173"
echo "Press Ctrl+C to stop both servers."
echo ""

tail -f "$BACKEND_LOG" "$FRONTEND_LOG" &
TAIL_PID=$!

wait "$TAIL_PID"
