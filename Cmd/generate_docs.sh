#!/bin/bash
# Script de génération de la documentation Sphinx
# Doit être lancé depuis la racine de DagBot2 ou depuis Cmd/

# Se placer à la racine du projet
cd "$(dirname "$0")/.."

echo "[*] Génération de la documentation avec Sphinx..."

if [ -f "Code/Backend/.venv/bin/activate" ]; then
    source Code/Backend/.venv/bin/activate
fi

# S'assurer que les dépendances dev sont disponibles
code_dir="Code/Backend"
doc_dir="Doc/sphinx"

if [ ! -d "$doc_dir" ]; then
    echo "[!] Le dossier $doc_dir n'existe pas. Création..."
    mkdir -p "$doc_dir"
fi

if [ ! -f "$doc_dir/conf.py" ]; then
    echo "[*] Initialisation de Sphinx..."
    cd "$doc_dir"
    # Configuration minimale si Sphinx n'a jamais été initialisé
    sphinx-quickstart -q -p "DagBot2" -a "DagBot2 Team" -v "1.0" --ext-autodoc --ext-viewcode --ext-napoleon .
    
    # Injection du chemin Backend dans conf.py
    cat << 'EOF' >> conf.py
import os
import sys
sys.path.insert(0, os.path.abspath('../../Code/Backend'))
EOF
    cd ../..
fi

echo "[*] Génération des stubs API (sphinx-apidoc)..."
sphinx-apidoc -o "$doc_dir/api" "$code_dir" -f --module-first

echo "[*] Construction HTML..."
cd "$doc_dir"
sphinx-build -b html . _build/html
cd ../..

echo "[✓] Terminée. La documentation est disponible dans $doc_dir/_build/html/index.html"
