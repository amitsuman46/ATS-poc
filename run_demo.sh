#!/bin/bash
# ATS Demo Runner Script

echo "Starting Backend API (FastAPI)..."
cd "$(dirname "$0")/backend"
source venv/bin/activate
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

echo "Starting Frontend App (React/Vite)..."
cd ../frontend
npm run dev -- --open &
FRONTEND_PID=$!

echo "=========================================="
echo "    NEXGEN ATS - DEMO IS RUNNING!"
echo "=========================================="
echo "Frontend URL: http://localhost:5173"
echo "Backend API:  http://localhost:8000"
echo "Press Ctrl+C to stop both servers."
echo "=========================================="

trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT TERM
wait
