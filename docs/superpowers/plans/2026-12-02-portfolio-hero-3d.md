# Portfolio Hero 3D Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On desktop computers with a mouse, replace the SVG block scene with a three.js scene that unfolds from a flat grid, lights blocks on hover, dives into a clicked block to reach its section, and toggles between 2D and 3D; everyone else keeps today's SVG hero.

**Architecture:**
- **Eligibility and loading.** An inline `<head>` check marks eligible pages (`html.hero-3d-pending`).
- **The 3D scene.** A new ES module, `portfolio/hero3d.js`, imports the self-hosted `portfolio/vendor/three.module.min.js` and builds the scene from the existing `SCENE_BLOCKS` (global from `hero.js`). It renders into a canvas behind the SVG.
- **Labels.** The SVG's link layer (`a.blk-link` labels, dots and leader lines) is reused as the label overlay, and its dots and lines are moved to the projected block positions.
- **Fallback.** The SVG hero remains the fallback for any failure. `#top[data-mode]` records the state: `svg`, `3d` or `2d`.

**Tech Stack:** three.js 0.187.0 (vendored ES module build), vanilla JS, CSS, Playwright (Chromium WebGL via SwiftShader), `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-02-portfolio-hero-3d-design.md`

## Global Constraints

- three.js only for the hero, **self-hosted** at `portfolio/vendor/three.module.min.js`, pinned to `0.187.0`. No CDN, no build step. Everything else stays dependency-free.
- **Eligibility:** WebGL available, `(min-width: 960px) and (min-height: 720px)`, `(hover: hover) and (pointer: fine)`, not `prefers-reduced-motion: reduce`, and URL without `?hero=svg`. Otherwise the SVG hero is unchanged.
- **The SVG hero is the fallback for every failure:** import error, no WebGL, context lost, not ready. No visitor ever sees an empty hero. No console errors on fallback.
- **Load sequence:** unfold only if the scene is ready within **1.5 s** of first paint. Otherwise the SVG entrance plays, and a late 3D arrival crossfades (~0.4 s) straight to the 3D state. If the hero has scrolled out of view, the swap is silent.
- **Same four `a.blk-link` elements** in both modes, in reading order Work, Experience, About, Contact. Never removed from the DOM; hidden only via opacity/visibility.
- Colours as the SVG hero: top `#224aa6` (hover `#3f6fd6`), sides `#102f78` / `#0a225c`, edges ice `rgba(212,230,251,.42)`. Linked edges are brighter; decorative blocks are dimmer.
- Content stays in `data.js`; Daleelak is "building", never "launched".
- Commits on `portfolio-redesign`, staging only named paths.

## Review Focus

1. **Clicking the visible centre of each block dives into that block, never a neighbour** (raycast front-most). Test in Task 2: `clicks reach the block you see`.
2. **Slow three.js download (>1.5 s):** the visitor sees the SVG entrance once, then a crossfade to 3D, with no second rise. Test in Task 3: `late three.js crossfades without unfold`.
3. **Vendor file missing or erroring:** the SVG hero stays, with no console errors. Test in Task 1: `missing three.js keeps SVG hero`.
4. **Keyboard:** Tab order is Work, Experience, About, Contact, then 2D, then 3D; Enter on a label dives. Test in Task 4: `keyboard dive`.
5. **Back button after diving to About:** the home hero shows the normal 3D view, with no stuck blue overlay. Test in Task 4: `back from about restores hero`.

---

### Task 1: Vendor three.js, eligibility gate, fallback-safe tests

**Files:**
- Create: `portfolio/vendor/three.module.min.js` (copied from npm `three@0.187.0/build/three.module.min.js`), `portfolio/vendor/LICENSE-three.txt`, `tests/portfolio/e2e/hero3d-gate.spec.js`
- Modify: `portfolio/index.html` (inline `<head>` gate + `<script type="module" src="hero3d.js">`), `portfolio/hero3d.js` (create, stub), `portfolio/styles.css`, existing hero specs (`hero.spec.js`, `hero-motion.spec.js`, `hero-review-fixes.spec.js`)

**Interfaces:**
- **Produces the inline gate:**
  - sets `html.hero-3d-pending` when eligible;
  - also sets `window.__hero3dEligible = true|false`.
- **Produces `hero3d.js`:** an ES module, initially a stub that, when eligible, dynamically imports `./vendor/three.module.min.js`.
  - On import failure: removes `hero-3d-pending`, leaves `#top[data-mode="svg"]`.
  - On success, for now: also removes `hero-3d-pending` (the real scene comes in Task 2).
- **`#top` gets `data-mode="svg"`** in HTML by default.

- [ ] **Step 1: Failing tests** in `hero3d-gate.spec.js`:
  - `desktop mouse is eligible`: at 1280×800, `html` has class `hero-3d-pending` at DOMContentLoaded (record it with `addInitScript`).
  - `reduced motion is not eligible`: `__hero3dEligible === false`, and no element with class `hero__canvas`.
  - `small or short windows are not eligible`: same check at 375×800 and at 1280×700.
  - `touch devices are not eligible`: a context with `hasTouch: true, isMobile: true` at 1366×1024 gives `false`.
  - `?hero=svg forces the SVG hero`: `false`.
  - `missing three.js keeps SVG hero` *(RF3)*:
    - `page.route("**/vendor/three.module.min.js", r => r.abort())`;
    - after 2 s, `#top[data-mode="svg"]`, `.hero-scene .blk` visible, the class `hero-3d-pending` is gone, and there are no `pageerror` events.
- [ ] **Step 2: Re-point the SVG-specific hero tests at the fallback.**
  - In `hero.spec.js`, `hero-motion.spec.js` and `hero-review-fixes.spec.js`, change `page.goto("/")` to `page.goto("/?hero=svg")` in tests that assert SVG-only details (block links count, callout visibility and size, block click targets, rise-in animation, bottom-row fit).
  - Keep plain `/` for tests about text, nav and contrast.
  - Run `npx playwright test`: the old tests still PASS, and the new gate tests FAIL.
- [ ] **Step 3: Implement.**
  - `npm i -D three@0.187.0` in `tests/portfolio`; copy the module build and the LICENSE into `portfolio/vendor/`.
  - Inline gate script after the theme script:
    - try a WebGL context on a throwaway canvas;
    - check the three media queries and `URLSearchParams`.
  - CSS: under `html.hero-3d-pending`, `.hero-scene .blk` is `visibility: hidden; animation: none` and `.hero-scene .blk-links` is `opacity: 0`. Labels exist but are invisible until a mode settles.
  - `hero3d.js` stub as described in Interfaces.
- [ ] **Step 4:** `npm run unit && npx playwright test`: all PASS.
- [ ] **Step 5:** Commit `portfolio/vendor portfolio/index.html portfolio/hero3d.js portfolio/styles.css tests/portfolio/package.json tests/portfolio/package-lock.json tests/portfolio/e2e`, with message "Portfolio: three.js vendored, 3D hero eligibility gate".

### Task 2: The 3D scene in its final state, labels follow it, clicks by raycast

**Files:** Modify `portfolio/hero3d.js`, `portfolio/styles.css`; Create `tests/portfolio/e2e/hero3d-scene.spec.js`

**Interfaces:**
- **Consumes:** `SCENE_BLOCKS` and `HERO` (classic-script globals, readable from the module).
- **Mapping:** grid `(x, y, z-up)` → three.js `(x, z, y)`. A block is a `BoxGeometry(w, h, d)` centred at `(x + w/2, h/2, y + d/2)`.
- **Materials:** `MeshBasicMaterial`, one per face colour (+X side `#102f78`, +Z side `#0a225c`, top `#224aa6`).
- **Edges:** `LineSegments(EdgesGeometry)`, plus rack-stripe lines for `stripes`.
- **Camera:** a `PerspectiveCamera` (fov ≈ 22°) on the isometric diagonal, framed to the `.hero__scene` box.
- **Canvas:** `canvas.hero__canvas`, absolutely positioned to fill `.hero__scene`, behind the SVG.
- **Module-internal functions:**
  - `projectTop(k) -> {x, y}`: client px of linked block k's top-face centre.
  - `syncLabels()`: moves each `a.blk-link[data-k]`'s dot and the first point of its leader polyline to `projectTop(k)`, converted to SVG user units via `svg.getScreenCTM().inverse()`.
  - `pick(clientX, clientY) -> k | null`: raycast, nearest hit; decorative blocks return null.
- **Mode:**
  - `#top[data-mode="3d"]`;
  - in 3D mode the SVG's painted blocks group (`.hero-scene > g[aria-hidden]`) is `display: none`;
  - the link layer stays.
- **Input:**
  - pointermove over the canvas highlights the picked block, its label's leader line, and `cursor: pointer`;
  - a click on a picked block navigates to its href (Task 4 replaces this with the dive);
  - hover/focus on a label highlights its block.

- [ ] **Step 1: Failing tests** in `hero3d-scene.spec.js` (1280×800):
  - `3D scene replaces the SVG blocks`: within 4 s, `#top[data-mode="3d"]`, `canvas.hero__canvas` visible, and the painted SVG blocks group hidden.
  - `labels sit on their blocks`: for each `a.blk-link`, the dot's centre and the WebGL pixel under it differ from the hero background. Read it via `page.screenshot` clipped to 1×1 at the dot centre; the colour must not be the gradient colour at that y.
  - `clicks reach the block you see` *(RF1)*:
    - for each href, reload and click (no force) at the label dot's centre and at 12px above it;
    - expect the URL for that href.
  - `hover lights the block`: move the mouse to the Experience dot; that label's `.callout__line` stroke becomes `rgb(255, 255, 255)`.
  - `canvas is hidden from assistive tech`: `aria-hidden="true"`.
- [ ] **Step 2:** `npx playwright test hero3d-scene`: FAIL.
- [ ] **Step 3: Implement** the scene, framing, render function, `syncLabels`, picking and hover, and the swap to `data-mode="3d"`. Render on demand: a `requestRender()` that schedules one rAF. Resize via a ResizeObserver on `.hero__scene`.
- [ ] **Step 4:** `npm run unit && npx playwright test`: all PASS. Take a screenshot at 1280×800 and compare it against the SVG hero framing; adjust the camera until the stack fills the same box.
- [ ] **Step 5:** Commit `portfolio/hero3d.js portfolio/styles.css tests/portfolio/e2e/hero3d-scene.spec.js`, with message "Portfolio: 3D hero scene with raycast picking".

### Task 3: Unfold, 2D/3D toggle, load sequence

**Files:** Modify `portfolio/hero3d.js`, `portfolio/index.html` (toggle markup), `portfolio/styles.css`; Create `tests/portfolio/e2e/hero3d-motion.spec.js`

**Interfaces:**
- **View state:** a single interpolated view `t ∈ [0, 1]`. 0 is flat (top-down, square-on, heights ×0.02, tile titles shown); 1 is 3D (isometric, full heights, callouts shown). `animateTo(t1, ms) -> Promise`.
- **Toggle markup**, in `.hero__bottom` before the icon links:
  `<div class="hero__view" role="group" aria-label="View" hidden><button type="button" data-view="2d" aria-pressed="false">2D</button><button type="button" data-view="3d" aria-pressed="true">3D</button></div>`.
  - Each button has an `aria-label`: "Flat view" or "3D view".
  - The `hidden` attribute is removed only when 3D is active.
- **Tile titles in 2D:** HTML spans `.hero__tile-title[data-k]` positioned at the projected tile centres. They're `aria-hidden` because the labels already carry the names.
- **`data-mode`:** `"2d"` while the view is at or heading to 0, `"3d"` otherwise.
- **Load:**
  - `performance.now()` at module start vs the first-paint mark (`performance.getEntriesByName("first-contentful-paint")`, falling back to `0`).
  - Ready within 1500 ms: start at t = 0, `animateTo(1, 1600)`, staggered heights, labels fade in after.
  - Later than 1500 ms: the gate class was already dropped at 1500 ms by a timer, so the SVG entrance played; crossfade the canvas in at t = 1 over 400 ms.
  - Hero not in view: no animation at all.

- [ ] **Step 1: Failing tests** in `hero3d-motion.spec.js` (1280×800):
  - `unfold ends in 3D with labels`: `data-mode` becomes `3d` and the four labels have opacity `"1"` within 3 s.
  - `starts flat`: an init script records `data-mode` and the tile titles' visibility 300 ms after DOMContentLoaded; expect `2d` (or still pending) with tile titles visible or pending.
  - `toggle to 2D and back`:
    - click `[data-view="2d"]`; expect `data-mode="2d"`, `aria-pressed` swapped, labels hidden (opacity `"0"`, still in the DOM), tile titles visible;
    - click `[data-view="3d"]` to reverse.
  - `late three.js crossfades without unfold` *(RF2)*:
    - delay the vendor route by 2500 ms;
    - at 1.6 s the SVG `.blk` is visible and animating;
    - after load, `data-mode="3d"` with no intermediate `2d` (record mode changes via a MutationObserver init script).
  - `toggle hidden when 3D inactive`: at `/?hero=svg`, `.hero__view` is hidden.
- [ ] **Step 2:** `npx playwright test hero3d-motion`: FAIL.
- [ ] **Step 3: Implement** the view interpolation (camera position/up/FOV blend and height scale), the per-block stagger, tile titles, the toggle, and the load-sequence timer.
- [ ] **Step 4:** `npm run unit && npx playwright test`: all PASS. Capture frames at 0 / 400 / 900 / 1600 ms of the unfold and check them against the reference sheet named in the spec.
- [ ] **Step 5:** Commit `portfolio/hero3d.js portfolio/index.html portfolio/styles.css tests/portfolio/e2e/hero3d-motion.spec.js`, with message "Portfolio: 3D hero unfold and 2D/3D toggle".

### Task 4: Dive into a block, page transitions, keyboard

**Files:** Modify `portfolio/hero3d.js`, `portfolio/script.js` (about-page overlay fade), `portfolio/about.html` (overlay element), `portfolio/index.html` (overlay element), `portfolio/styles.css`; Create `tests/portfolio/e2e/hero3d-dive.spec.js`

**Interfaces:**
- **Overlay:** `<div class="dive-overlay" aria-hidden="true"></div>` on both pages. It's fixed and full-screen, with `opacity: 0` and `pointer-events: none` by default.
- **`dive(k) -> Promise`:**
  - fades the labels out;
  - tweens the camera over 900 ms (ease-in) to above block k's top centre, looking straight down, near enough that the top face fills the view;
  - over the last 300 ms, sets the overlay colour to the block's top colour and fades it to opacity 1.
- **Then, for in-page hrefs:**
  - `history.pushState` to the hash, then jump-scroll to the section (scroll-behaviour auto);
  - reset the camera to t = 1 and show the labels;
  - fade the overlay out over 500 ms.
- **For `about.html`:** `sessionStorage.setItem("dive", colour)`, then `location.href = "about.html"`. In `script.js`, `about.html` reads the flag, starts the overlay at opacity 1 in that colour, fades it out over 500 ms, and clears the flag.
- **Events:** clicks on a picked block, and clicks or Enter on an `a.blk-link`, are intercepted (`preventDefault`) in 3D/2D mode and call `dive(k)`. Modifier-clicks (Cmd/Ctrl/Shift, middle button) keep normal link behaviour.
- **`pageshow`** (back/forward cache): reset the overlay to opacity 0, the camera to t = 1, and the labels visible.

- [ ] **Step 1: Failing tests** in `hero3d-dive.spec.js` (1280×800):
  - `dive to Work lands on the section`:
    - click the Work label;
    - within 2.5 s, the URL ends `#work`, `#work .section__title` is in the viewport below the nav, and the overlay opacity is `"0"`;
    - record that the overlay reached opacity > 0.9 at some point (a MutationObserver or polling init script).
  - Same for Experience and Contact.
  - `dive to About opens about page out of blue`: the URL becomes `about.html`; the overlay's initial opacity on about is `"1"`, and it is `"0"` within 1 s.
  - `keyboard dive` *(RF4)*: Tab from the nav Résumé link visits Work, Experience, About, Contact, `[data-view="2d"]`, `[data-view="3d"]`; Enter on Experience lands on `#experience`.
  - `cmd-click opens normally`: with `click({ modifiers: ["Meta"] })` on the Work label, no overlay animation (opacity stays `"0"`).
  - `back from about restores hero` *(RF5)*: dive to About, `page.goBack()`; the overlay opacity is `"0"`, `data-mode="3d"`, and the labels are visible.
  - `dive from 2D`: switch to 2D, click the Contact tile (at its title centre), land on `#contact`.
- [ ] **Step 2:** `npx playwright test hero3d-dive`: FAIL.
- [ ] **Step 3: Implement** `dive`, the overlay, the event interception, the about-page fade, and the `pageshow` reset.
- [ ] **Step 4:** `npm run unit && npx playwright test`: all PASS.
- [ ] **Step 5:** Commit `portfolio/hero3d.js portfolio/script.js portfolio/about.html portfolio/index.html portfolio/styles.css tests/portfolio/e2e/hero3d-dive.spec.js`, with message "Portfolio: dive into a block to reach its section".

### Task 5: Robustness, docs, final check

**Files:** Modify `portfolio/hero3d.js`, `portfolio/README.md`; Create `tests/portfolio/e2e/hero3d-robust.spec.js`

- [ ] **Step 1: Failing tests:**
  - `idle hero does not keep rendering`: after the unfold, count `requestAnimationFrame` callbacks over 1 s (wrap rAF in an init script); expect ≤ 2.
  - `context loss falls back to SVG`: call `canvas.getContext("webgl2").getExtension("WEBGL_lose_context").loseContext()`; within 1 s, `data-mode="svg"`, SVG blocks visible, labels visible, no `pageerror`.
  - `resizing below the gate falls back`: resize from 1280×800 to 800×800; expect `data-mode="svg"` and the list layout.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3: Implement.**
  - Stop the rAF loop when nothing is animating.
  - On `webglcontextlost`: dispose, remove the canvas, set `data-mode="svg"`, show the SVG blocks and labels at their SVG positions (call `frameScene()`; restore the original dot and line coordinates by re-rendering the SVG via `renderHeroScene`).
  - On the eligibility media queries turning false: do the same.
  - README: `hero3d.js` and `vendor/`, `?hero=svg`, the ~170 KB gzip note, and the three.js licence.
- [ ] **Step 4:** `npm run unit && npx playwright test`: all PASS. Regenerate screenshots (`npx playwright test screens`) and also capture 1440×900 frames of the unfold, hover, 2D and mid-dive. Review them and fix anything off.
- [ ] **Step 5:** Commit `portfolio/hero3d.js portfolio/README.md tests/portfolio/e2e/hero3d-robust.spec.js`, with message "Portfolio: 3D hero fallbacks and docs".
