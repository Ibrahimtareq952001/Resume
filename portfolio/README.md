# Ibrahim Tareq — Portfolio

A single-page, dependency-free portfolio site (plain HTML/CSS/JS) that mirrors my
résumé and links every project on my GitHub. The only external request is the
IBM Plex Sans web font; icons are inline SVG.

## Structure

| File | Purpose |
|------|---------|
| `index.html` | Page markup and section layout |
| `styles.css` | All styling, dark/light themes, responsive rules |
| `data.js` | **Single source of truth**: experience, projects, skills, certifications |
| `script.js` | Renders `data.js`; theme toggle, mobile menu, current section in the nav |
| `resume.pdf` | Downloadable résumé (copy of the compiled `../resume.pdf`) |
| `og.png` | 1200×630 link-preview card (LinkedIn, WhatsApp, Slack) |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Site icons |

Projects and experience entries can carry a `flow` array, which draws the small
architecture diagram under the description (see the comment at the top of `data.js`).

To update content, edit **`data.js`**; no HTML changes needed. Keep it in step with
`cv/*.tex`, and copy `../resume.pdf` here whenever the LaTeX résumé is recompiled.

## Preview locally

Open `index.html` directly, or serve it (recommended, so relative paths work):

```bash
cd portfolio
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy to GitHub Pages (free, gets you a live URL)

**Option A — dedicated user site (nicest URL: `ibrahimtareq952001.github.io`)**

1. Create a new public repo named exactly `Ibrahimtareq952001.github.io`.
2. Copy the contents of this `portfolio/` folder into the repo root.
3. Push. GitHub Pages serves it automatically within a minute.

**Option B — project site under this repo**

1. Push this folder to the `Resume` repo.
2. Repo → Settings → Pages → Source: `main` branch, `/portfolio` folder → Save.
3. Live at `https://ibrahimtareq952001.github.io/Resume/portfolio/`.

Other one-click hosts (drag the `portfolio` folder in): **Netlify**, **Vercel**,
**Cloudflare Pages**.
