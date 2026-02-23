# Plan - Update Documentation

This plan outlines the steps to update the project documentation using Sphinx, ensuring all new modules are covered and the generation process is automated.

## 1. Environment Setup
- [ ] Check if `sphinx` and `sphinx_rtd_theme` are installed in the `.venv`.
- [ ] Install them if necessary and update `Code/Backend/requirements.txt`.

## 2. Source Code Review
- [ ] Audit `Code/Backend` modules for missing or incomplete Google-style docstrings (PEP 257).
- [ ] Specifically check:
    - `models_db.py`
    - `database.py`
    - `services/llm_pool.py`
    - `services/debate/strategies.py`
    - `main.py`

## 3. Sphinx Configuration Update
- [ ] Update `Doc/sphinx/modules.rst` to include:
    - `strategies.py`
    - `llm_pool.py`
    - `models_db.py`
    - `database.py`
    - `main.py`
- [ ] Review and update `Doc/sphinx/architecture.rst` to reflect the current state of the orchestrator and debate strategies.

## 4. Documentation Generation
- [ ] Run `sphinx-build -b html Doc/sphinx Doc/sphinx/_build/html`.
- [ ] Verify the output for any warnings or errors.

## 5. Automation
- [ ] Create `Cmd/generate_doc.sh` to allow easy regeneration of documentation.
- [ ] Add the execution of this script to the main `start.sh` or suggest it as a post-update step.

## 6. Validation
- [ ] Open the generated `index.html` (if possible via browser subagent) to confirm visual quality.
- [ ] Ensure all new classes and functions are visible.
