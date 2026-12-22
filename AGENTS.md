# Agent Instructions

## Git commits

- Do not add a co-author line to commits. No `Co-Authored-By:` trailer.
- Do not add AI attribution or "Generated with" footers to commit messages.
- Write commit messages as the repo owner would write them.
- Do not push commits unless the repo owner or the person prompting you tells you to push or deploy.

## Project layout

- Static site served from the repo root. All asset paths are relative.
- Browser scripts live in `js/` and are loaded by `index.html`.
- `server.js` is a static preview server: `node server.js [port]`.
- GitHub Pages publishes from the `main` branch root at `danielsukhanov.me`.

## Checks before pushing

- Run `npm run lint` (ESLint) and fix errors.
- The `Lint` workflow in `.github/workflows/lint.yml` runs on every push and pull request.
