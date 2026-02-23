"""Sphinx configuration for DagBot2 Arena documentation."""

import os
import sys

# Add backend source path for autodoc
sys.path.insert(0, os.path.abspath('../../Code/Backend'))

# -- Project information -------------------------------------------------------
project = 'DagBot2 Arena'
copyright = '2026, DagBot2 Team'
author = 'DagBot2 Team'
release = '2.0.0'

# -- General configuration -----------------------------------------------------
extensions = [
    'sphinx.ext.autodoc',
    'sphinx.ext.napoleon',
    'sphinx.ext.viewcode',
    'sphinx.ext.intersphinx',
    'sphinx.ext.todo',
]

templates_path = ['_templates']
exclude_patterns = ['_build', 'Thumbs.db', '.DS_Store']

# Napoleon settings (Google-style docstrings)
napoleon_google_docstring = True
napoleon_numpy_docstring = False

# -- Options for HTML output ---------------------------------------------------
html_theme = 'sphinx_rtd_theme'
html_static_path = ['_static']
html_theme_options = {
    'navigation_depth': 4,
    'display_version': True,
}

# -- Intersphinx ---------------------------------------------------------------
intersphinx_mapping = {
    'python': ('https://docs.python.org/3', None),
    'pydantic': ('https://docs.pydantic.dev/latest/', None),
}

# -- Todo extension ------------------------------------------------------------
todo_include_todos = True
