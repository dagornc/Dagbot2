#!/bin/bash

# Configuration
PROJECT_ROOT="/Users/cdagorn/Projets_Python/DagBot2"
DOC_DIR="$PROJECT_ROOT/Doc/sphinx"
BUILD_DIR="$DOC_DIR/_build"
BACKEND_DIR="$PROJECT_ROOT/Code/Backend"

echo "🦖 Updating documentation for DagBot2 Arena..."

# Activate virtual environment
if [ -d "$BACKEND_DIR/.venv" ]; then
    source "$BACKEND_DIR/.venv/bin/activate"
else
    echo "❌ Virtual environment not found in $BACKEND_DIR/.venv"
    exit 1
fi

# Ensure Sphinx is installed
if ! command -v sphinx-build &> /dev/null; then
    echo "❌ sphinx-build could not be found. Installing dependencies..."
    pip install Sphinx sphinx-rtd-theme
fi

# Clean previous build
echo "🧹 Cleaning previous build..."
rm -rf "$BUILD_DIR"

# Build HTML documentation
echo "🏗️ Building HTML documentation..."
sphinx-build -b html "$DOC_DIR" "$BUILD_DIR/html"

if [ $? -eq 0 ]; then
    echo "✅ Documentation successfully generated in $BUILD_DIR/html"
    echo "🔗 Open $BUILD_DIR/html/index.html to view it."
else
    echo "❌ Documentation generation failed."
    exit 1
fi
