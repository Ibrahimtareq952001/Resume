# Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the portfolio to a calm one-colour look, replace the project list with an animated-diagram carousel, and add an About page, all still driven by `data.js`.

**Architecture:** Plain classic `<script>` files loaded in order (`data.js`, `util.js`, `diagram.js`, `carousel.js`, `script.js`) that share globals, with no build step. Each file except `script.js` ends with a guarded `module.exports` so its pure functions can be unit-tested in Node. Browser behaviour is checked with Playwright against a static server. Test tooling lives in `tests/portfolio/`, outside `portfolio/`, so it never gets deployed.

**Tech Stack:** HTML, CSS (custom properties, scroll-snap, `offset-path`), vanilla JS (ES2020), Manrope from Google Fonts, Node 22 `node --test`, `@playwright/test` (Chromium).

**Spec:** `docs/superpowers/specs/2026-12-02-portfolio-redesign-design.md`

## Global Constraints

- No framework, bundler or build step in `portfolio/`. No new runtime dependencies (Manrope from Google Fonts is the only external request).
- No loading screen, sound, custom cursor, film grain, timecode, or smooth-scroll library.
- One colour only: light `--bg: #eff6fb`, `--ink: #0040a1`. Dark is navy background with ice-blue ink. No other accents; drop `#0b6a8c` / `#66bfe2` everywhere, including favicons and `theme-color`.
- `--ink-muted` is a solid hex (not alpha) with contrast ≥ 4.5:1 on `--bg` and `--surface` in both themes.
- Type: Manrope 400–800; display `clamp(38px, 6vw, 60px)`, line-height 1.1, `letter-spacing: -0.045em`; section headings ~40px; statement `clamp(24px, 2.9vw, 32px)`; body 18px / 1.4 weight 500; labels 13px.
- `canonical`, `og:url`, `og:image` stay absolute `https://ibrahimtareq952001.github.io/…` on both pages.
- Theme is set before first paint from `localStorage.theme` or the system setting, on **both** pages.
- Everything moving stops under `prefers-reduced-motion: reduce` (final state shown).
- Content rules: Daleelak is never described as launched; no grade, military service, security tools/skills lists, ethical-hacking course, or avatar. The graduation project is **Cloud Deploy** everywhere.
- Content edits happen only in `data.js`. HTML holds only structure and empty render targets.
- Commits go on branch `portfolio-redesign`, staging only the paths each task names. The working tree has unrelated uncommitted résumé changes that must never be staged.

## Review Focus

1. **Phone width (375px) with a 5-step flow plus notes:** the diagram switches to vertical and the page never scrolls sideways. Test in Task 4: `no horizontal overflow at 375px`.
2. **Resizing desktop → phone after load:** the diagrams re-render vertical without a reload. Test in Task 5: `diagram orientation follows viewport`.
3. **Dark theme:** diagram strokes and text follow `--ink` (they use `currentColor`), so nothing stays light-blue-on-navy invisible. Test in Task 5: `diagram uses ink colour in dark theme`.
4. **Opening `about.html` directly with a saved dark theme:** no light flash; `data-theme="dark"` is set before body render. Test in Task 6: `about honours saved theme before paint`.
5. **Arriving at `index.html#work` from the About nav:** the page lands on the Work section with the carousel initialised at slide 1. Test in Task 6: `about nav Work link lands on carousel`.

---

## File Structure

| Path | Responsibility |
|---|---|
| `portfolio/data.js` | All content: existing arrays + Cloud Deploy rename, NLP `flow`, new `ABOUT` |
| `portfolio/util.js` (new) | `esc`, `inlineLinks`: pure string helpers |
| `portfolio/diagram.js` (new) | `layoutFlow`, `renderFlow`: flow array → SVG markup |
| `portfolio/carousel.js` (new) | `clampIndex`, `formatCounter`, `initCarousel`: carousel behaviour |
| `portfolio/script.js` | Per-page guarded rendering, theme, menu, active nav, reveal-on-scroll, diagram re-render on resize |
| `portfolio/styles.css` | Whole visual system, shared by both pages |
| `portfolio/index.html` | Home shell: nav, hero, Work, Experience, Skills, Education, Contact |
| `portfolio/about.html` (new) | About shell: statement, story, timeline, off the clock, languages, contact |
| `portfolio/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Recoloured "IT" mark |
| `portfolio/README.md` | Updated structure and font notes |
| `tests/portfolio/package.json`, `playwright.config.js` | Test tooling (not deployed) |
| `tests/portfolio/unit/*.test.js` | `node --test` unit tests |
| `tests/portfolio/e2e/*.spec.js` | Playwright browser tests |
| `.gitignore` | Ignore `tests/portfolio/node_modules`, `test-results`, `playwright-report` |

Script load order on both pages (at end of `<body>`): `data.js`, `util.js`, `diagram.js`, `carousel.js`, `script.js`.

Export guard used at the end of `data.js`, `util.js`, `diagram.js`, `carousel.js`:

```js
if (typeof module === "object" && module.exports) module.exports = { /* names */ };
```

In `diagram.js`, get `esc` with `const _esc = typeof esc === "function" ? esc : require("./util.js").esc;` (browser global, or Node require).

---

### Task 1: Test tooling, content changes and content guard-rails

**Files:**
- Create: `tests/portfolio/package.json`, `tests/portfolio/playwright.config.js`, `tests/portfolio/unit/data.test.js`, `portfolio/util.js`, `tests/portfolio/unit/util.test.js`
- Modify: `portfolio/data.js`, `.gitignore`

**Interfaces:**
- Produces: globals `EXPERIENCE`, `PROJECTS`, `MORE_PROJECTS`, `SKILLS`, `CERTIFICATIONS`, `ABOUT`, all exported from `data.js`.
- `ABOUT` shape:
  `{ statement: string, story: string[], timeline: {when: string, what: string}[], interests: {name: string, text: string}[], languages: {name: string, level: string}[], closing: string }`
  `story` and `interests[].text` may contain `[label](url)` links.
- `esc(s: any) -> string` (moved from `script.js`, same behaviour); `inlineLinks(s: string) -> string`: escapes, then turns `[label](url)` into `<a class="text-link" href="url">label</a>`, adding `target="_blank" rel="noopener"` when url starts with `http`. Only `http(s):`, `mailto:`, `#…`, and relative `*.html…` URLs become links; anything else stays as escaped text.

- [ ] **Step 1: Branch and tooling**

```bash
cd /Users/ibrahimtarek/Downloads/Ibrahim_s_Resume
git switch -c portfolio-redesign
```
`tests/portfolio/package.json`: private, scripts `"unit": "node --test unit/"`, `"e2e": "playwright test"`, devDependency `@playwright/test`. Then `cd tests/portfolio && npm install && npx playwright install chromium`.
`playwright.config.js`: `testDir: "e2e"`, Chromium only, `baseURL: "http://localhost:4173"`, `webServer: { command: "python3 -m http.server 4173 --directory ../../portfolio", url: "http://localhost:4173", reuseExistingServer: true }`.
Append to `.gitignore`: `tests/portfolio/node_modules/`, `tests/portfolio/test-results/`, `tests/portfolio/playwright-report/`.

- [ ] **Step 2: Write failing tests** in `unit/data.test.js` (require `../../../portfolio/data.js`):
  - `every project has a flow of 2+ steps`: each `PROJECTS[i].flow.length >= 2`.
  - `graduation project is Cloud Deploy`: `PROJECTS[0].title === "Cloud Deploy"`, `area` contains `"team lead & system architect"`; `JSON.stringify` of all exports contains no `"Contabo Cloud Portal"`.
  - `NLP labs have a flow`: the project titled `"Natural language processing labs"` has a flow whose names include `"DPO"`.
  - `ABOUT is complete`: `ABOUT.story.length === 5`; `ABOUT.timeline.length === 10`, first `when === "2017"`, last `when === "Now"`; `ABOUT.languages` names `["Arabic", "English"]`; `ABOUT.story.join(" ")` contains `bluesky-ransomware-blue-team-lab-c2829ac2e804`.
  - `content rules`: lowercased JSON of all exports contains none of `"launched"`, `"military"`, `"grade"`, `"nmap"`, `"metasploit"`, `"burp"`, `"kali"`, `"ethical hacking"`.

  In `unit/util.test.js`:
  - `esc escapes the five characters`: `esc(\`<a href="x">'&\`)` → `"&lt;a href=&quot;x&quot;&gt;&#39;&amp;"`.
  - `inlineLinks makes external links`: `inlineLinks("on [Medium](https://m.com/x)")` → `'on <a class="text-link" href="https://m.com/x" target="_blank" rel="noopener">Medium</a>'`.
  - `inlineLinks keeps internal links in-tab`: `inlineLinks("[Work](index.html#work)")` has no `target=`.
  - `inlineLinks refuses javascript: urls`: `inlineLinks("[x](javascript:alert(1))")` contains no `<a`.
  - `inlineLinks escapes label text`: `inlineLinks("[<b>](https://a.b)")` contains `&lt;b&gt;`.

- [ ] **Step 3: Run** `cd tests/portfolio && npm run unit`. Expected: FAIL (Cloud Deploy, ABOUT, util.js missing).

- [ ] **Step 4: Implement**
  - `util.js` with `esc`, `inlineLinks`, and the export guard. Remove `esc` from `script.js` (now global from `util.js`). Add `<script src="util.js"></script>` before `script.js` in `index.html`.
  - `data.js`, `PROJECTS[0]`: title `"Cloud Deploy"`, area `"Graduation project, team lead & system architect"`, description rewritten from the spec ("Graduation project naming"), keeping the existing `flow`, `stack`, `links`.
  - NLP `flow`: `["Raw text", "Tokenizer", { name: "PyTorch models", note: "classifier, NER, NMT" }, { name: "Q-LoRA", note: "Qwen 1.5B" }, "DPO"]`.
  - `ABOUT`: `statement` = *I love the moment an architecture stops being a diagram and starts running.*; `story` = the five approved paragraphs **verbatim** from the spec, with "Medium" linked to the BlueSky post, "Daleelak" → `index.html#experience`, "Cloud Deploy" → `index.html#work`; `timeline` = the 10 spec rows (`what` text as in the spec table, without italics markup); `interests` = Linux / Writing (links to Medium profile and GitHub) / Practice (LeetCode, HackerRank, Codewars); `languages` = Arabic "Native", English "Professional (B2)"; `closing` = "If you're building something that has to be right, I'd like to hear about it."
  - Update the header comment in `data.js` to document `ABOUT` and the `[label](url)` syntax. Add the export guard.

- [ ] **Step 5: Run** `npm run unit`. Expected: all PASS. Open `http://localhost:4173` (`python3 -m http.server 4173 --directory portfolio`); the old page still renders with the title "Cloud Deploy" and no console errors.

- [ ] **Step 6: Commit**
```bash
git add .gitignore tests/portfolio/package.json tests/portfolio/package-lock.json tests/portfolio/playwright.config.js tests/portfolio/unit portfolio/data.js portfolio/util.js portfolio/script.js portfolio/index.html
git commit -m "Portfolio: Cloud Deploy naming, About content, test tooling"
```

---

### Task 2: Diagram renderer

**Files:**
- Create: `portfolio/diagram.js`, `tests/portfolio/unit/diagram.test.js`

**Interfaces:**
- Consumes: `esc` (Task 1).
- Produces:
  - `layoutFlow(steps: (string|{name, note?})[], orientation: "horizontal"|"vertical") -> { width: number, height: number, nodes: {x, y, w, h, name, note}[], edges: {x1, y1, x2, y2}[], track: string }`. `track` is an SVG path `d` string (`M … L …`) through the node centres, used as the dot's `offset-path`.
  - `renderFlow(steps, { orientation, label }) -> string`, which returns:
    ```html
    <figure class="flow" data-orientation="horizontal|vertical">
      <svg class="flow__svg" viewBox="0 0 W H" aria-hidden="true" focusable="false">
        <line class="flow__edge" pathLength="1" …/> <!-- per edge, with marker-end arrow -->
        <g class="flow__node" style="--i:N"><rect pathLength="1" rx="10" …/><text class="flow__name">…</text><text class="flow__note">…</text></g>
        <circle class="flow__dot" r="4" style="offset-path: path('TRACK')"/>
      </svg>
      <ol class="sr-only" aria-label="LABEL"><li>Name: note</li>…</ol>
    </figure>
    ```
    All strokes and fills use `currentColor`. `--i` is the node's index, for staggered draw-in.
- Geometry decisions: node `h = note ? 64 : 48`; `w = max(96, round(max(name.length * 8.6, (note||"").length * 7.2) + 32))`; gap between nodes 48 (horizontal) / 32 (vertical); padding 8 all round. Horizontal: nodes in a row, vertically centred to the tallest. Vertical: nodes stacked, each centred on the widest. Edges run from one node's edge to the next node's edge, through the centre line.

- [ ] **Step 1: Write failing tests** in `unit/diagram.test.js`:
  - `horizontal layout keeps nodes in order without overlap`: for `["A", {name:"Kafka", note:"broker"}, "C"]`, every `nodes[i+1].x >= nodes[i].x + nodes[i].w + 48`, and `width === last.x + last.w + 8`.
  - `vertical layout stacks nodes`: `nodes[i+1].y >= nodes[i].y + nodes[i].h + 32`, and all centres share one x.
  - `edges count is steps minus one`: `edges.length === 2`; each edge's start lies on node i's right (h) / bottom (v) edge.
  - `track starts and ends at first and last node centres`.
  - `renderFlow escapes text`: `renderFlow(["<x>"], {orientation:"horizontal", label:"L"})` contains `&lt;x&gt;` and no `<x>`.
  - `renderFlow has accessible list`: the output contains `<ol class="sr-only" aria-label="L">`, one `<li>` per step, and `"Kafka: broker"`.
  - `renderFlow sets orientation attribute`.
  - `single-step flow renders no edges or dot`.

- [ ] **Step 2: Run** `npm run unit`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `layoutFlow` and `renderFlow` in `portfolio/diagram.js` with the export guard. Define the arrowhead `<marker id>` per SVG with a unique id (a counter), so several SVGs on one page don't collide.
- [ ] **Step 4: Run** `npm run unit`. Expected: PASS.
- [ ] **Step 5: Commit**: `git add portfolio/diagram.js tests/portfolio/unit/diagram.test.js && git commit -m "Portfolio: SVG flow diagram renderer"`

---

### Task 3: Visual system, nav, hero and restyled sections

**Files:**
- Modify: `portfolio/styles.css` (rewrite), `portfolio/index.html`, `portfolio/script.js`, `portfolio/favicon.svg`, `portfolio/favicon-32.png`, `portfolio/apple-touch-icon.png`
- Create: `tests/portfolio/unit/contrast.test.js`, `tests/portfolio/e2e/home.spec.js`

**Interfaces:**
- Produces CSS tokens, defined on `:root` (light) and `[data-theme="dark"]`: `--bg`, `--surface`, `--ink`, `--ink-muted`, `--line`. Plus classes `.wrap`, `.section`, `.section__title`, `.statement`, `.text-link`, `.btn`, `.icon-btn`, `.sr-only`, `.reveal` (later tasks reuse them).
- `script.js` renders only when the target exists: `const $ = (id) => document.getElementById(id);` and `if ($("experienceList")) …` for every block.

- [ ] **Step 1: Write failing tests**
  `unit/contrast.test.js` reads `portfolio/styles.css`, extracts the five tokens from the `:root{…}` block and the `[data-theme="dark"]{…}` block (each value a 6-digit hex), and computes the WCAG ratio:
  - `light ink on bg >= 7`, `light ink-muted on bg >= 4.5`, `light ink-muted on surface >= 4.5`
  - same three for dark
  - `light bg is #eff6fb and ink is #0040a1`
  - `no legacy accent`: the stylesheet contains neither `0b6a8c` nor `66bfe2` (case-insensitive).

  `e2e/home.spec.js`:
  - `home loads without console errors` (collect `pageerror` and `console` errors; expect none).
  - `hero shows name, headline and role in first screen`: at 1280×800, `h1` has text "Ibrahim Tareq"; the text "Software engineer who builds the systems underneath." is visible; "Co-founder & founding engineer @ Daleelak" is visible; all three bounding boxes have `y + height < 800`.
  - `nav links`: the nav has links Work (`#work`), Experience (`#experience`), About (`about.html`), Contact (`#contact`), and a Résumé download.
  - `no now panel`: `#now-title` count is 0.
  - `theme toggle flips and persists`: click the toggle, then `html[data-theme]` changes, and after reload it is unchanged.
  - `uses Manrope`: `getComputedStyle(document.body).fontFamily` contains "Manrope".

- [ ] **Step 2: Run** `npm run unit && npm run e2e -- home`. Expected: FAIL.
- [ ] **Step 3: Implement**
  - `styles.css` rewritten to the Global Constraints values. The dark palette and `--ink-muted` values are the builder's choice, within the contrast tests. Restyle Experience, Skills, Education and Contact. Keep skip link, mobile menu and focus rings (2px `--ink` outline, offset 3px).
  - `index.html`: swap the font link to Manrope (400;500;600;700;800); `theme-color` metas to `#eff6fb` / the dark `--bg`; new nav (Work, Experience, About, Contact, theme toggle, Résumé); new hero per the spec (h1 name, headline as `.statement`-sized display line, role/education/location lines, GitHub/LinkedIn/Medium/Email links); remove the "What I'm working on" panel; rename `#projects` to `#work` and give it a heading "Work" plus a statement line and an empty `<div id="workCarousel"></div>` (filled in Task 4). Keep `#moreList` under it. Each section gets one short statement line under its heading (builder writes these from the résumé).
  - `script.js`: guard every render; remove the old projects render (Task 4 replaces it).
  - Favicons: same "IT" mark, white on `#0040a1`. Regenerate the PNGs from the SVG (`sips`/`rsvg-convert`, or whatever is installed).
- [ ] **Step 4: Run** `npm run unit && npm run e2e -- home`. Expected: PASS.
- [ ] **Step 5: Commit**: `git add portfolio/styles.css portfolio/index.html portfolio/script.js portfolio/favicon.svg portfolio/favicon-32.png portfolio/apple-touch-icon.png tests/portfolio/unit/contrast.test.js tests/portfolio/e2e/home.spec.js && git commit -m "Portfolio: one-colour visual system, new nav and hero"`

---

### Task 4: Work carousel

**Files:**
- Create: `portfolio/carousel.js`, `tests/portfolio/unit/carousel.test.js`, `tests/portfolio/e2e/carousel.spec.js`
- Modify: `portfolio/script.js`, `portfolio/styles.css`, `portfolio/index.html` (add `carousel.js` and `diagram.js` script tags)

**Interfaces:**
- Consumes: `PROJECTS`, `esc`, `renderFlow`.
- Produces:
  - `clampIndex(i: number, n: number) -> number`, which clamps to `[0, n-1]`.
  - `formatCounter(i: number, n: number) -> string`, giving `"02 / 06"` (1-based, zero-padded to 2).
  - `initCarousel(root: HTMLElement) -> { goTo(i: number): void, index(): number }`.
  - DOM contract, rendered by `script.js` into `#workCarousel`:
    ```html
    <div class="carousel" role="region" aria-roledescription="carousel" aria-label="Projects">
      <div class="carousel__bar"><span data-carousel-counter aria-live="polite">01 / 06</span>
        <button data-carousel-prev aria-label="Previous project">←</button><button data-carousel-next aria-label="Next project">→</button></div>
      <div class="carousel__track" tabindex="0">
        <article class="slide" aria-roledescription="slide" aria-label="1 of 6: Cloud Deploy">
          <div class="slide__frame"><header>title, area, year</header>{renderFlow(...)}</div>
          <div class="slide__caption">description, stack, links | "Course project, source not public"</div>
        </article>…
      </div>
    </div>
    ```
  - Active slide: class `is-active`. The carousel dispatches `slidechange` (`detail: { index }`) on `root`.
- Behaviour decisions:
  - The track is a horizontal `scroll-snap-type: x mandatory` scroller, with slides `scroll-snap-align: center`. Slide width is ~72% of the track on desktop and ~92% under 720px.
  - The active index comes from an IntersectionObserver on the slides (threshold 0.6), relative to the track.
  - `goTo` uses `slide.scrollIntoView({ inline: "center", block: "nearest", behavior })`, with `behavior` set to `"auto"` under reduced motion and `"smooth"` otherwise.
  - ←/→ keys are handled on `root` only. Clicking a non-active slide's frame calls `goTo` on it. `focusin` inside a non-active slide calls `goTo` on it.
  - The prev button is `disabled` at index 0 and next at n−1. No wrapping.
  - Non-active slides: `.slide__frame` at opacity 0.35 and scale 0.94; `.slide__caption` hidden with `visibility: hidden` (still in the DOM and read by screen readers via the slide's label and list, but out of the tab order). Keyboard users move with ←/→ on the track or the buttons, and the active caption's links are then tabbable. `focusin` on any non-active slide (for example a programmatic focus) still centres it.
  - Diagram orientation is `"vertical"` when `matchMedia("(max-width: 719px)")` matches, else `"horizontal"`.

- [ ] **Step 1: Write failing tests**
  `unit/carousel.test.js`: `clampIndex(-1,6)===0`, `clampIndex(9,6)===5`, `clampIndex(3,6)===3`; `formatCounter(0,6)==="01 / 06"`, `formatCounter(5,6)==="06 / 06"`.
  `e2e/carousel.spec.js` (1280×800 unless noted):
  - `renders six slides with diagrams`: 6 `.slide`, each containing `svg.flow__svg`; the first slide's label is "1 of 6: Cloud Deploy".
  - `starts at first slide`: counter "01 / 06", prev disabled, first slide `.is-active`.
  - `next button advances`: click next, then counter "02 / 06" and slide 2 `.is-active`.
  - `arrow keys move when focused`: focus the track, press ArrowRight twice, then "03 / 06"; press ArrowLeft, then "02 / 06".
  - `arrow keys do nothing when focus is outside`: focus the body, press ArrowRight, counter unchanged.
  - `stops at the end`: go to the last slide, next is disabled, ArrowRight keeps "06 / 06".
  - `clicking a neighbour centres it`.
  - `only the active caption is visible, all are in the DOM`: 6 `.slide__caption` in the DOM; exactly one `toBeVisible()`; every project's description text is present in `page.content()`.
  - `RTM shows private note`: the slide "Reverse Time Migration solver" caption contains "Course project, source not public".
  - `no horizontal overflow at 375px` *(Review Focus 1)*: at 375×800, `document.documentElement.scrollWidth <= 375`, and the active slide's figure has `data-orientation="vertical"`.
  - `swipe-sized layout on phone`: at 375px, the active `.slide` width ≥ 0.85 × the track width.
- [ ] **Step 2: Run** `npm run unit && npm run e2e -- carousel`. Expected: FAIL.
- [ ] **Step 3: Implement** `carousel.js` (helpers + `initCarousel` + export guard), the slide rendering in `script.js` (render, then `initCarousel(document.querySelector("#workCarousel .carousel"))`), and the carousel CSS.
- [ ] **Step 4: Run** `npm run unit && npm run e2e`. Expected: PASS (home tests still pass).
- [ ] **Step 5: Commit**: `git add portfolio/carousel.js portfolio/script.js portfolio/styles.css portfolio/index.html tests/portfolio/unit/carousel.test.js tests/portfolio/e2e/carousel.spec.js && git commit -m "Portfolio: project carousel with flow diagrams"`

---

### Task 5: Motion, diagram animation, Experience diagram, responsive re-render

**Files:**
- Modify: `portfolio/styles.css`, `portfolio/script.js`
- Create: `tests/portfolio/e2e/motion.spec.js`

**Interfaces:**
- Consumes: `renderFlow`, `.slide.is-active`, `slidechange`.
- Produces: class `.flow.is-playing` (set on the active slide's figure, and on the Experience figure once it enters view); class `.reveal` / `.reveal.is-in` on sections.
- Animation decisions (CSS only, keyed off classes):
  - `.flow__node rect` and `.flow__edge` use `stroke-dasharray: 1; stroke-dashoffset: 1` → `0` when `.is-playing`, over 500ms, with delay `calc(var(--i) * 120ms)`. Node text fades in with the same stagger.
  - `.flow__dot`: hidden unless `.is-playing`; animates `offset-distance: 0% → 100%` over 2.4s linear infinite, after the draw-in finishes (delay = steps × 120ms + 500ms, set inline as `--dot-delay`).
  - The dot pauses (`animation-play-state: paused`) when the carousel is off-screen. An IntersectionObserver on `#work` toggles a `.is-offscreen` class on the carousel.
  - `.reveal`: opacity 0, translateY 16px → visible over 600ms when `.is-in` is added (IntersectionObserver, once).
  - `@media (prefers-reduced-motion: reduce)`: dasharray/offset none, opacity 1, no transforms, `.flow__dot { display: none }`, `.reveal` fully visible.
- The Experience entry with `flow` (Daleelak) renders through `renderFlow` (replacing the old `<ol class="flow">` HTML builder in `script.js`) and gets `.is-playing` once when scrolled into view.
- Responsive: on a change of `matchMedia("(max-width: 719px)")`, re-render every figure with the new orientation, keeping `.is-playing` on the active one.

- [ ] **Step 1: Write failing tests** in `e2e/motion.spec.js`:
  - `active slide diagram plays`: the active slide's `.flow` has class `is-playing`; inactive ones do not.
  - `reduced motion shows final state`: `page.emulateMedia({ reducedMotion: "reduce" })`, reload, then for the active slide `getComputedStyle(rect).strokeDashoffset` is `"0"` or `"0px"`, `.flow__dot` is not visible, and every `.reveal` has computed opacity `"1"`.
  - `diagram orientation follows viewport` *(Review Focus 2)*: load at 1280, the figure is `horizontal`; `setViewportSize(375×800)`, then `expect.poll` until the active figure is `vertical`.
  - `diagram uses ink colour in dark theme` *(Review Focus 3)*: set `localStorage.theme="dark"`, reload, and the computed `color` of `.flow__svg` equals the computed `--ink` on `html`.
  - `experience shows Daleelak diagram`: `#experience svg.flow__svg` exists, and its sr-only list contains "Hash chain".
- [ ] **Step 2: Run** `npm run e2e -- motion`. Expected: FAIL.
- [ ] **Step 3: Implement** the CSS and `script.js` changes above.
- [ ] **Step 4: Run** `npm run unit && npm run e2e`. Expected: all PASS.
- [ ] **Step 5: Commit**: `git add portfolio/styles.css portfolio/script.js tests/portfolio/e2e/motion.spec.js && git commit -m "Portfolio: diagram animation, scroll reveals, reduced motion"`

---

### Task 6: About page

**Files:**
- Create: `portfolio/about.html`, `tests/portfolio/e2e/about.spec.js`
- Modify: `portfolio/script.js`, `portfolio/styles.css`

**Interfaces:**
- Consumes: `ABOUT`, `inlineLinks`, `esc`, shared CSS tokens/classes, theme/menu code.
- Produces: render targets in `about.html`: `#aboutStatement`, `#aboutStory`, `#aboutTimeline` (`<ol class="timeline">`, each `<li><time>when</time><p>what</p></li>`), `#aboutInterests` (`<dl>`), `#aboutLanguages` (`<dl>`), `#aboutClosing`.
- `about.html`: the same `<head>` pattern as `index.html`, including the inline theme script; `<title>About Ibrahim Tareq</title>`; its own description; canonical and `og:url` set to `https://ibrahimtareq952001.github.io/about.html`; `og:image` the absolute `og.png`. Nav: name mark → `index.html`; links Work (`index.html#work`), Experience (`index.html#experience`), About (`about.html`, `aria-current="page"`), Contact (`#contact` on this page); theme toggle; Résumé. A `<noscript>` note links to `resume.pdf`. The contact block matches the home page. Same five scripts.
- Timeline order: oldest first. A thin vertical `--line` rule on the left, with dates in a fixed-width column.

- [ ] **Step 1: Write failing tests** in `e2e/about.spec.js`:
  - `about loads without console errors`.
  - `statement and story`: `#aboutStatement` text equals `ABOUT.statement`; `#aboutStory p` count is 5; the first paragraph starts "It started with Linux."
  - `medium link`: an `a[href*="bluesky-ransomware-blue-team-lab"]` exists inside `#aboutStory`, with `target="_blank"`.
  - `timeline`: 10 `#aboutTimeline li`; the first `time` is "2017" and the last is "Now".
  - `languages and interests`: the text includes "Arabic", "Native", "English", "LeetCode".
  - `absolute canonical`: `link[rel=canonical]` href is `https://ibrahimtareq952001.github.io/about.html`; `og:image` starts with `https://`.
  - `about honours saved theme before paint` *(Review Focus 4)*: `addInitScript(() => localStorage.setItem("theme","dark"))`, then goto `about.html`, and `html[data-theme="dark"]` is set (assert in a `DOMContentLoaded` listener added via `addInitScript` that records `document.documentElement.dataset.theme`).
  - `about nav Work link lands on carousel` *(Review Focus 5)*: click Work in the About nav; the URL ends `index.html#work`, `#work` is in the viewport, and the counter reads "01 / 06".
  - `home nav About link opens about page`.
  - `no forbidden content`: the about page's text, lowercased, contains none of "military", "grade", "nmap", "metasploit".
- [ ] **Step 2: Run** `npm run e2e -- about`. Expected: FAIL.
- [ ] **Step 3: Implement** `about.html`, the guarded About renderers in `script.js`, and the About styles (statement at display size, story at 18–20px with a ~62ch measure, the timeline, the two `<dl>` blocks). Add `.reveal` to the About sections.
- [ ] **Step 4: Run** `npm run unit && npm run e2e`. Expected: all PASS.
- [ ] **Step 5: Commit**: `git add portfolio/about.html portfolio/script.js portfolio/styles.css tests/portfolio/e2e/about.spec.js && git commit -m "Portfolio: About page with story and timeline"`

---

### Task 7: Docs, share card, final visual check

**Files:**
- Modify: `portfolio/README.md`, `portfolio/og.png` (if practical)
- Create: `tests/portfolio/e2e/screens.spec.js`

- [ ] **Step 1: README.** Update the structure table (add `about.html`, `util.js`, `diagram.js`, `carousel.js`), "Manrope" instead of IBM Plex, the `ABOUT` / `[label](url)` notes, and how to run the tests (`cd tests/portfolio && npm install && npm run unit && npm run e2e`). Note that `tests/` is not part of the deploy.
- [ ] **Step 2: Share card.** If a renderer is available (Playwright screenshot of a 1200×630 HTML card, built in the scratchpad, not in `portfolio/`), regenerate `og.png` in the new palette: name, headline line, `#eff6fb` / `#0040a1`. Skip if it fails; it isn't blocking.
- [ ] **Step 3: Screenshot spec.** `screens.spec.js` saves full-page screenshots of `index.html` and `about.html` at 375, 768 and 1280 wide, in light and dark themes, to `tests/portfolio/test-results/screens/`. Run `npm run e2e -- screens`. Expected: 12 files written.
- [ ] **Step 4: Look at every screenshot.** Check against the spec: one colour only, hero facts in the first screen, the carousel's neighbours dimmed, diagrams legible at every width, no clipped text, the timeline aligned. Fix anything found and re-run the full suite (`npm run unit && npm run e2e`). Expected: all PASS.
- [ ] **Step 5: Commit**: `git add portfolio/README.md portfolio/og.png tests/portfolio/e2e/screens.spec.js && git commit -m "Portfolio: README, share card, screenshot check"`
