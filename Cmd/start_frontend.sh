#!/bin/bash
# Standalone script to start the React frontend
set -e

cd "$(dirname "$0")/../Code/Frontend"

echo "⚛️ Starting React Frontend (Vite)..."
npm run dev -- --port 5173
