#!/bin/bash
# Standalone script to start the FastAPI backend
set -e

cd "$(dirname "$0")/../Code/Backend"

echo "🚀 Starting FastAPI Backend..."
if [ -d ".venv" ]; then
    source .venv/bin/activate
fi

export PYTHONPATH=$PYTHONPATH:.
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
