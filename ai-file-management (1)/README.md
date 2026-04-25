ai-file-management

This repository is a Next.js frontend project with some optional Python tooling.

Quick status
- Frontend: Next.js project (see `package.json`). Use `pnpm`/`npm` to install Node deps.
- Python: A virtual environment `.venv` exists and a `requirements.txt` was added and installed into the venv.

Setup (Windows PowerShell)
1) Node (frontend)
   - Install dependencies (pnpm recommended if you use pnpm):
     pnpm install
   - Run dev server:
     pnpm dev

2) Python tooling (optional)
   - Activate the venv:
     & ".\.venv\Scripts\Activate.ps1"
   - Install packages (already done in this repo):
     & ".\.venv\Scripts\python.exe" -m pip install -r requirements.txt
   - Run tests (if any):
     pytest

Notes and recommended next steps
- I added and installed development Python packages for convenience. If you prefer to keep runtime and dev-only packages separated, I can split `requirements.txt` into `requirements.txt` and `dev-requirements.txt`.
- The project is primarily Node/Next — Python tooling is optional and only needed for scripts or processing tasks.
- I updated `.gitignore` to ignore `.venv/` and `pip-install.log` to avoid committing virtual environment files.

If you want, I can:
- Commit these changes to git and create a branch.
- Separate dev and runtime Python dependencies.
- Add a simple Python script under `scripts/` that demonstrates using installed packages (example: scan `app/` folder and print file stats).
