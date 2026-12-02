# Ibrahim Tareq — Portfolio

A two-page, dependency-free portfolio site (plain HTML/CSS/JS) that mirrors my
résumé and links every project on my GitHub. The only external request is the
Manrope web font; icons are inline SVG.

The look is one colour: deep blue ink on pale ice in light mode, ice ink on navy
in dark mode. The home page opens on a dark blue hero whose isometric blocks
("the systems underneath") link to Work, Experience, About and Contact. Projects are shown in a carousel; each one's architecture is drawn
as an animated diagram.

## Structure

| File | Purpose |
|------|---------|
| `index.html` | Home: dark hero with the isometric blocks, Work carousel, Experience, Skills, Education, Contact |
| `about.html` | About: statement, story, timeline, off the clock, languages, contact |
| `styles.css` | All styling for both pages, light/dark themes, responsive rules, motion |
| `data.js` | **Single source of truth**: `HERO`, experience, projects, skills, certifications, `ABOUT` |
| `util.js` | `esc` and `inlineLinks` string helpers |
| `diagram.js` | Turns a `flow` array into an SVG diagram (plus a screen-reader list) |
| `carousel.js` | Carousel behaviour: buttons, arrow keys, swipe, counter |
| `hero.js` | The hero's isometric "server stack" SVG; four blocks link to the page's sections |
| `script.js` | Renders `data.js` into whichever page is open; theme, menu, active nav, animations |
| `resume.pdf` | Downloadable résumé (copy of the compiled `../resume.pdf`) |
| `og.png` | 1200×630 link-preview card (LinkedIn, WhatsApp, Slack) |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Site icons |

Every project carries a `flow` array, which draws its architecture diagram in the
carousel (see the comment at the top of `data.js`). In `ABOUT.story` and
`ABOUT.interests`, write links as `[label](url)`.

To update content, edit **`data.js`**; no HTML changes needed. Keep it in step with
`cv/*.tex`, and copy `../resume.pdf` here whenever the LaTeX résumé is recompiled.

## Preview locally

```bash
cd portfolio
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Tests

Tests live in `../tests/portfolio/` and are **not** part of the deploy.

```bash
cd tests/portfolio
npm install && npx playwright install chromium   # first time only
npm run unit    # data rules, diagram layout, carousel helpers, colour contrast
npm run e2e     # both pages in Chromium: carousel, motion, themes, About
```

## Deploy to GitHub Pages

The live site is the separate user-site repo `Ibrahimtareq952001.github.io`.
Copy the contents of this `portfolio/` folder into that repo's root and push;
GitHub Pages serves it within a minute.

`og:url`, `og:image` and `canonical` on both pages are absolute URLs on
`https://ibrahimtareq952001.github.io/`. Update them if the site ever moves.
