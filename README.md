# Daniel Sukhanov — Portfolio

**Current live site:** <https://dandargaming.github.io/Portfolio/>

**Custom domain:** <https://danielsukhanov.me/> (see [Deployment](#deployment) to connect it)

A static, dependency-free portfolio for Daniel Sukhanov, Immersive Software Engineering student at the University of Limerick. Plain HTML, CSS and JavaScript — no build step, no framework, no bundler. The visual language is a baroque poster: charcoal and crimson, bone line-work, CRT scanning, and 1-bit ordered dithering rendered live on `<canvas>`.

## Sections

- **Hero** — dithered stone statue in a CRT frame, ASCII/glitch treatment, live Spotify card.
- **Under the hood** — short profile and headline facts.
- **Work** — Mizo (real-time Irish Sign Language recognition), Sleer (image dithering in C/SDL3, with an in-page dithering demo) and NarcoPolo (satellite radar boat detection).
- **The archive** — public repositories, languages and links.
- **What I've been up to** — Whopathon and the CASSINI Space Hackathon.
- **Education** — ISE at UL and QQI Level 5 at Portlaoise Institute.
- **Toolkit** — languages, frameworks and tools.
- **Contact** — CV download, email, GitHub and LinkedIn.

## Structure

```
.
├─ index.html                 all markup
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
├─ assets/
│  ├─ whopathon.jpg
│  ├─ narcopolo.jpg
│  ├─ statue.png
│  └─ Daniel_Sukhanov_CV_2026-11-18.pdf
├─ server.js                  tiny static server for local preview
└─ README.md
```

Scripts load at the end of `<body>` in that order. All paths are relative, so the site works from any subdirectory.

## Preview locally

From the repository root:

```sh
node server.js 8000
```

Then open <http://localhost:8000/>. Any static server works too, e.g. `npx serve .`.

Opening `index.html` directly from disk is fine for layout, but the CV button loads the PDF with `fetch`, so it needs a server (or GitHub Pages).

## Deployment

GitHub Pages publishes this repository from **Settings → Pages → Source: Deploy from a branch**, branch `main`, folder `/ (root)`. Every push to `main` updates the site. No build step or GitHub Actions workflow is required.

To connect `danielsukhanov.me`:

1. Verify the domain in your GitHub profile settings under **Pages**. Add the DNS TXT record GitHub provides to your DNS provider and keep it there to maintain verification.
2. In this repository, open **Settings → Pages**, enter `danielsukhanov.me` under **Custom domain**, and save. For branch-based publishing, GitHub stores this domain in a `CNAME` file at the repository root.
3. In Cloudflare DNS, point the apex domain to GitHub Pages with these `A` records:

   | Type | Name | Value |
   | --- | --- | --- |
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | CNAME | `www` | `dandargaming.github.io` |

   Replace any conflicting old website records for `@` or `www`; leave unrelated records such as MX and mail TXT records unchanged. Start with the Cloudflare proxy disabled (**DNS only**) for these records.
4. Once GitHub Pages verifies the domain and HTTPS is available, enable **Enforce HTTPS** in **Settings → Pages**. You can then optionally enable Cloudflare's proxy and set SSL/TLS mode to **Full (strict)**.

DNS and HTTPS changes may take up to 24 hours to take effect. GitHub's [custom domain documentation](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site) has further details.

## Editing

- **Copy and structure** — `index.html`.
- **Colours, fonts, spacing** — the tokens in `:root` at the top of `css/main.css`.
- **CV** — replace the PDF in `assets/`, then update `CV_URL` and `CV_NAME` in `js/interactions.js`.
- **Statue image** — replace `assets/statue.png`; the eye censor position lives in `js/interactions.js` (`EYE`).
- **Title censor timing** — `js/title-censor.js` (`start` / `end` fractions); appearance in `css/main.css` under `.summary h2::after` / `::before`.
- **Spotify card** — the Discord user ID for the Lanyard lookup is in `js/visuals.js` (`SPOTIFY_DISCORD_ID`).
- Fonts load from Google Fonts, so the intended typography needs a network connection.
- All motion is disabled under `prefers-reduced-motion: reduce`.

## Links

- GitHub: [@DandarGaming](https://github.com/DandarGaming)
- LinkedIn: [in/daniel-sukhanov](https://www.linkedin.com/in/daniel-sukhanov/)
- Email: [danielsukhanov2007@gmail.com](mailto:danielsukhanov2007@gmail.com)
