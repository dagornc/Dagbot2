#!/bin/bash
# Main orchestration script
set -e

echo "🦖 Checking prerequisites..."

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ python3 is not installed."
    exit 1
fi

# Check Node
if ! command -v node &> /dev/null; then
    echo "❌ node is not installed."
    exit 1
fi

echo "📦 Setting up environments..."

# Backend setup
cd Code/Backend
if [ ! -d ".venv" ]; then
    python3 -m venv .venv
fi
source .venv/bin/activate
pip install -r requirements.txt || echo "⚠️ requirements.txt not found yet"
cd ../..

# Frontend setup
cd Code/Frontend
if [ ! -d "node_modules" ]; then
    npm install || echo "⚠️ package.json not found yet"
fi
cd ../..

echo "🔥 Launching Backend and Frontend..."

# Run in background or separate terminals would be better, but for now:
# We'll use Chrome as requested in Mandate 12
if [[ "$OSTYPE" == "darwin"* ]]; then
    open -a "Google Chrome" http://localhost:5173
fi

./Cmd/start_backend.sh &
./Cmd/start_frontend.sh
sync
