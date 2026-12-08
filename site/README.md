# Daniel Sukhanov — portfolio

A static, dependency-free site: plain HTML, CSS and JavaScript, with the images and CV as real files in `assets/`.

## Structure

```
site/
├─ index.html                 markup only
├─ css/
│  ├─ reset.css               bare document defaults
│  └─ main.css                layout, type, sections, animations
├─ js/
│  ├─ visuals.js              dither engine: section bands, project canvases, lab, QQI meter,
│  │                          email copy, Spotify card
│  ├─ hero-statue.js          hero statue with the occasional glitch tear
│  ├─ interactions.js         ISE type-on, CV download, eye censor, email copy
│  ├─ ash-cloud.js            dither ash cloud behind the statue
│  ├─ reveal.js               fade blocks in as they reach the viewport
│  └─ title-censor.js         censor the "Under the hood" title with scroll
└─ assets/
   ├─ whopathon.jpg
   ├─ narcopolo.jpg
   ├─ statue.png
   └─ Daniel_Sukhanov_CV_2026-11-18.pdf
```

Scripts load at the end of `<body>` in the order above, which matches their original order in the single-file page.

## Preview locally

From the repository root:

```sh
node server.js 8000
```

Then open http://localhost:8000/site/ — or use any static server (`npx serve site`).

Opening `index.html` by double-click works for the layout, but the CV button loads the PDF with `fetch`, so it needs a server (or GitHub Pages).

## Publish on GitHub Pages

1. Push this repository to GitHub.
2. Settings → Pages → Build and deployment → Source: **Deploy from a branch**.
3. Branch: `main`, folder: `/site`.
4. The site appears at `https://<username>.github.io/<repo>/`.

If you would rather serve from the repository root, move the contents of `site/` up one level and keep the same relative paths.

## Editing

- **Copy and structure** — `index.html`.
- **Colours, fonts, spacing** — the tokens in `:root` at the top of `css/main.css`.
- **CV** — replace the PDF in `assets/`, then update `CV_URL` and `CV_NAME` in `js/interactions.js`.
- **Statue image** — replace `assets/statue.png`; the eye censor position lives in `js/interactions.js` (`EYE`).
- **Title censor timing** — `js/title-censor.js` (`start` / `end` fractions), appearance in `css/main.css` under `.summary h2::after` / `::before`.
- Fonts are loaded from Google Fonts; the page needs network access for the intended typography.
- All motion is disabled under `prefers-reduced-motion: reduce`.
