# Portfolio Hero Blocks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the light hero with a dark deep-blue hero whose centrepiece is an isometric SVG "server stack" of blocks, four of which link (with callouts) to Work, Experience, About and Contact.

**Architecture:** New classic script `portfolio/hero.js` (loaded after `diagram.js`) holds pure isometric geometry and `renderHeroScene`, exported for Node tests like the other modules. `script.js` renders the hero from a new `HERO` object in `data.js`. CSS adds a `.hero--scene` block and a `.nav.is-over-hero` state.

**Tech Stack:** as before: HTML/CSS/vanilla JS, `node --test`, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-02-portfolio-hero-blocks-design.md` (extends `2026-12-02-portfolio-redesign-design.md`)

## Global Constraints

- All constraints of the redesign plan still hold: no build step or dependencies, one-colour rule (blues only), reduced motion = static, content only in `data.js`, commits on `portfolio-redesign` staging named paths only.
- Hero gradient `#123a8f` → `#040b1e`; identical in light and dark theme.
- Hero text contrast ≥ 4.5:1 on `#123a8f` (lightest stop).
- Labels sentence case, no all caps. No copy of Tuba's text.
- Content rule: Daleelak work is "building", never "launched".

## Review Focus

1. **Keyboard user tabbing from the nav:** each of the four blocks receives visible focus in a sensible order (Work, Experience, About, Contact). Test in Task 2: `blocks are focusable in order`.
2. **Phone at 375px:** callouts hidden, list shown, no sideways scroll. Test in Task 3: `phone shows list, hides callouts`.
3. **Theme toggle while on the hero:** the hero stays dark and the nav stays readable in both themes. Test in Task 2: `nav readable over hero in both themes`.
4. **Hash links (`#work`) from a block:** land below the sticky nav, not under it. Test in Task 2: `Work block lands on Work section`.
5. **Existing first-screen facts:** name, headline and Daleelak line still visible above 800px. Covered by the existing `home.spec.js` test (must stay green).

---

### Task 1: HERO content and isometric geometry

**Files:** Modify `portfolio/data.js`, `tests/portfolio/unit/data.test.js`; Create `portfolio/hero.js`, `tests/portfolio/unit/hero.test.js`

**Interfaces:**
- `HERO = { headline: string, facts: string[3], now: string, sections: { title, text, href }[4] }`, exported from `data.js`.
- `isoPoint(x, y, z) -> [sx, sy]`: `sx = OX + (x - y) * U * 0.866`, `sy = OY + (x + y) * U * 0.5 - z * U`, with `U = 44`, `OX = 600`, `OY = 250`.
- `blockFaces({ x, y, w, d, h }) -> { top, left, right }`: each an array of 4 `[sx, sy]`. Top is z = h. Right face is the plane x = x + w; left face is the plane y = y + d.
- `SCENE_BLOCKS`: array of `{ x, y, w, d, h, link?: 0..3, stripes?: boolean }`, where `link` indexes `HERO.sections`.
- `renderHeroScene(sections) -> string`: an SVG `viewBox="0 0 1200 720"`, class `hero-scene`. Blocks are painted back to front (ascending `x + y`). Interactive blocks are wrapped in `<a class="blk blk--link" href aria-label="Title: text" style="--i:N">`, each with `<circle class="blk__dot">`, plus a `<g class="callout">` holding a `<line>` and two `<text>`s (title, text), wrapped in the same `<a>` so the label is clickable too. Decorative blocks are `<g class="blk" aria-hidden="true">`.

- [ ] **Step 1: Failing tests.**
  - `data.test.js`: `HERO has 4 sections linking to #work, #experience, about.html, #contact`; `HERO.now mentions Daleelak`.
  - `hero.test.js`:
    - `isoPoint origin`: `isoPoint(0, 0, 0)` equals `[600, 250]`.
    - `isoPoint axes`: x+1 moves right and down; y+1 moves left and down; z+1 moves up by 44.
    - `blockFaces shares edges`: the top face's corner at `(x+w, y+d, h)` appears in both side faces.
    - `scene has four linked blocks in Work, Experience, About, Contact order`: parse `renderHeroScene(HERO.sections)` for `<a class="blk blk--link"` and match the hrefs in order.
    - `scene escapes text`: with a section title `"<x>"`, the output contains `&lt;x&gt;`.
    - `painter order`: the `x + y` values of the rendered blocks are non-decreasing (read from `data-depth` attributes).
    - `fits viewBox`: every face point lies within 0..1200 × 0..720.
- [ ] **Step 2:** `npm run unit`: FAIL.
- [ ] **Step 3:** Implement `HERO` (copy from the spec), `hero.js` (constants, `isoPoint`, `blockFaces`, `SCENE_BLOCKS`, `renderHeroScene`, export guard). Side faces get rack stripes every 0.35 z-units when `stripes`. Each block `<g>` carries `data-depth="x+y"`.
- [ ] **Step 4:** `npm run unit`: PASS.
- [ ] **Step 5:** Commit `portfolio/data.js portfolio/hero.js tests/portfolio/unit/data.test.js tests/portfolio/unit/hero.test.js`, with message "Portfolio: hero content and isometric scene renderer".

### Task 2: Dark hero on the page, nav over hero

**Files:** Modify `portfolio/index.html`, `portfolio/script.js`, `portfolio/styles.css`; Create `tests/portfolio/e2e/hero.spec.js`

**Interfaces:**
- Hero markup: `section.hero.hero--scene#top > .wrap.hero__inner` containing:
  - `.hero__top` (`h1.hero__name`, `p.hero__headline#heroHeadline`, `ul.hero__facts#heroFacts`)
  - `#heroScene`
  - `ul.hero__list#heroList`
  - `.hero__bottom` (`p.hero__now#heroNow`, `.hero__links`, `a.btn.btn--light[href="#contact"]` "Get in touch")
- `script.js` fills these from `HERO` and `renderHeroScene`. An IntersectionObserver on `#top` toggles `nav.is-over-hero`.
- CSS:
  - The hero gets `margin-top: calc(-1 * var(--nav-h))` and `padding-top: var(--nav-h)` so the gradient runs under the nav, with `--nav-h: 69px`.
  - The hero ends with a 120px fade into `var(--bg)`.
  - `.blk--link:hover` and `:focus-visible` lift the block (`transform: translateY(-8px)`) and brighten edges and callout.

- [ ] **Step 1: Failing tests** in `hero.spec.js` (1280×800):
  - `hero is dark`: the computed `background-image` of `#top` contains `linear-gradient`.
  - `four block links`: `a.blk--link` count is 4, and their hrefs are `#work`, `#experience`, `about.html`, `#contact` in order.
  - `blocks are focusable in order` *(RF1)*: focus the Résumé link in the nav, then Tab until the active element is `a.blk--link`; the next three Tabs are the remaining blocks in order.
  - `Work block lands on Work section` *(RF4)*: click the Work block, then `#work .section__title`'s top is ≥ the nav's height.
  - `nav readable over hero in both themes` *(RF3)*: for light and dark, `nav` has class `is-over-hero` at the top, and the nav link colour has contrast ≥ 4.5 against `#123a8f` (compute from the RGB values). After scrolling 1200px, the class is gone.
  - `currently line`: `#heroNow` contains "Daleelak".
  - `hero text contrast`: the headline and facts colours have contrast ≥ 4.5 against `#123a8f`.
- [ ] **Step 2:** `npx playwright test hero`: FAIL.
- [ ] **Step 3:** Implement the markup, rendering, CSS and nav state. Remove the old hero links list (its links move to `.hero__bottom`). Load `hero.js` after `diagram.js`.
- [ ] **Step 4:** `npm run unit && npx playwright test`: all PASS, including the existing `home.spec.js` hero test *(RF5)*.
- [ ] **Step 5:** Commit `portfolio/index.html portfolio/script.js portfolio/styles.css tests/portfolio/e2e/hero.spec.js`, with message "Portfolio: dark hero with isometric system blocks".

### Task 3: Entrance motion, phones, final check

**Files:** Modify `portfolio/styles.css`, `portfolio/README.md`; Create `tests/portfolio/e2e/hero-motion.spec.js`

- [ ] **Step 1: Failing tests:**
  - `phone shows list, hides callouts` *(RF2)*: at 375×800, `#heroList a` count is 4 and visible; `.callout` is hidden; `scrollWidth <= 375`.
  - `entrance animates`: `.hero-scene .blk` has a computed `animation-name` that isn't `none`.
  - `reduced motion is static`: under `reducedMotion: "reduce"`, every `.blk` has `animation-name` `none` and opacity `"1"`.
- [ ] **Step 2:** `npx playwright test hero-motion`: FAIL.
- [ ] **Step 3:** CSS:
  - Rise-in keyframes (translateY 24px and opacity 0 → 0, 1), delay `calc(var(--i) * 90ms)`.
  - Callout line draw (`pathLength` dash), after the blocks have risen.
  - Everything under `prefers-reduced-motion: no-preference`.
  - Under 720px: hide `.callout`, show `#heroList`, scene `max-height: 46vh`.
  - Update the README structure table (`hero.js`).
- [ ] **Step 4:** `npm run unit && npx playwright test`: all PASS. Regenerate screenshots (`npx playwright test screens`), view the 1280 / 768 / 375 home captures in both themes, fix anything off, re-run all tests.
- [ ] **Step 5:** Commit `portfolio/styles.css portfolio/README.md tests/portfolio/e2e/hero-motion.spec.js`, with message "Portfolio: hero entrance motion and phone layout".
