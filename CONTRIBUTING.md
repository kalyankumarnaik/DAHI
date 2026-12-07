# Contributing & Manual Pull Request Guide

Thank you for contributing to **Kumbha Dahi**. Because this project is pure static HTML/CSS/JS, every change can be reviewed visually in a browser and validated with `tests.html` before opening a Pull Request.

---

## Branch Naming Convention
- `feat/<short-name>` — New features (e.g. `feat/customer-admin-dashboards`)
- `fix/<short-name>` — Bug fixes (e.g. `fix/local-timezone-delivery-date`)
- `docs/<short-name>` — Documentation updates (e.g. `docs/client-handoff-pack`)
- `chore/<short-name>` — Config, assets, or cleanup

---

## Manual Pull Request Workflow

### 1. Ensure `main` is up to date
```bash
git checkout main
git pull origin main
```

### 2. Create a dedicated feature branch
```bash
git checkout -b feat/client-submission-pack
```

### 3. Stage and commit your changes cleanly
```bash
git status
git add .
git commit -m "docs: add client handoff pack, QA suite, and PR templates"
```

### 4. Push the branch to GitHub / Remote
```bash
git push -u origin feat/client-submission-pack
```

### 5. Open a Pull Request
- **Via GitHub Web UI:** Open your repository on GitHub → click **Compare & pull request** → fill out `.github/PULL_REQUEST_TEMPLATE.md` → request review → **Squash and merge**.
- **Via GitHub CLI (`gh`):**
  ```bash
  gh pr create --base main --head feat/client-submission-pack --title "Client Submission Pack & Dashboards" --body-file .github/PULL_REQUEST_TEMPLATE.md
  ```

---

## Pre-PR Verification Checklist
1. Open `index.html` and scroll through all 10 clips (or run **Auto-Play Story**).
2. Add a matka and pairing to basket, apply `DAHI10`, and submit a test order.
3. Open `customer.html` and verify the order appears in the live 5-stage pipeline.
4. Open `admin.html` and change the order status; confirm `customer.html` reflects the update and **Export Orders CSV** downloads cleanly.
5. Open `tests.html` and verify every automated check passes with zero failures.
