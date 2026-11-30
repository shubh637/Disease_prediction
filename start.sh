#!/bin/bash
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "==> Killing any existing backend on port 8000..."
lsof -ti tcp:8000 | xargs kill -9 2>/dev/null || true

echo "==> Starting FastAPI backend..."
cd "$ROOT"
python3 -m uvicorn backend:app --reload --port 8000 &
BACKEND_PID=$!

echo "==> Starting React frontend..."
cd "$ROOT/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "  Backend  → http://127.0.0.1:8000"
echo "  Frontend → http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop both."

trap "echo ''; echo 'Stopping...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" INT TERM
wait
