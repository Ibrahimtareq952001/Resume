# Portfolio hero in real 3D: unfold, dive, 2D/3D

Date: 2026-12-02 · Extends `2026-12-02-portfolio-hero-blocks-design.md` and
`2026-12-02-portfolio-redesign-design.md` (their constraints still apply unless changed here).

## Intent

Ibrahim wants the hero to feel like tubaozkan.com's home, which he showed and which Claude
recorded frame by frame in a real browser. Four movements:

1. **Unfold on load.** A flat grid of tiles seen from above tilts into an isometric view
   while the tiles rise into blocks of different heights; then the callouts appear.
2. **Hover.** The block under the pointer lights up (already in the SVG hero).
3. **Dive on click.** Labels fade, the camera flies down into the clicked block until its
   top face fills the screen, the screen becomes solid blue, then the destination appears
   out of that blue.
4. **2D / 3D toggle** next to the "currently" line: flattens the scene to the tile grid
   (labels on the tiles) or raises it again.

Make it his: his blocks ("the systems underneath" server stack, same layout and four
sections as the current hero), his colours and copy. Do not copy Tuba's text, labels,
layout or styling beyond the interaction pattern.

## Decisions (his)

- **Approach B: a real 3D engine (three.js)**, chosen over animating the SVG, accepting
  the extra download and that it breaks the earlier "no dependencies" rule for the hero.
- All four movements above.

## Changed constraints

- three.js is allowed **for the hero only**, self-hosted (no CDN), loaded as an ES module.
  Everything else on the site stays dependency-free. Still no build step.
- Download budget: three.js module ≈ 0.7 MB raw / ≈ 170 KB gzipped (GitHub Pages gzips).
  It must load **after** first paint and never block the page.

## Approaches considered

- **B (chosen):** three.js WebGL scene; true perspective camera for the dive.
- A: animate the existing SVG with plain JS (no dependency; dive is a flat zoom). Rejected
  by Ibrahim in favour of the exact feel.
- CDN-hosted three.js: rejected; a third-party request and an outage point for the hero.

## Design

### Progressive enhancement (the existing SVG hero is the fallback)

- The page renders exactly as today first (SVG scene, links, list, everything).
- Then `hero3d.js` (`<script type="module">`) checks: WebGL available, viewport is the
  desktop layout (≥ 960 × 720, same rule as the callouts), and
  `prefers-reduced-motion` is not `reduce`. If all pass it imports
  `vendor/three.module.min.js`, builds the scene, and swaps it in: the SVG blocks are
  hidden, the canvas shows. If anything fails (no WebGL, import error, context lost), the
  SVG hero simply stays. No visitor ever sees an empty hero.
- Phones/tablets and short windows keep the current SVG + list layout (decided earlier:
  labels too small there). Reduced motion keeps the static SVG.

### Scene

- Same nine blocks as `SCENE_BLOCKS` in `hero.js` (reuse that array: positions, sizes,
  heights, which four are links, stripes). Units: one grid unit = one three.js unit.
- Look matches the SVG hero: flat-shaded faces in the same three blues (top `#224aa6`,
  sides `#102f78` / `#0a225c`), thin ice edges (`EdgesGeometry`), rack stripes as lines on
  striped blocks, decorative blocks dimmer. No lighting/shadows needed (unlit materials
  with per-face colours) so it reads like the drawing.
- Transparent canvas over the existing hero gradient.
- Camera: `PerspectiveCamera` with a narrow field of view (~22°) placed far out along the
  isometric diagonal so the 3D state looks nearly isometric. Scene framed so it sits where
  the SVG scene sits today (same box between headline and bottom row).

### Movements

1. **Unfold (once per page load):** start top-down, block heights ≈ 0 (flat tiles with
   their titles printed on the four link tiles). Over ~1.6 s: camera swings to the
   isometric angle while heights grow to their values (eased, slightly staggered back to
   front). Then callouts fade in. Total ≤ 2.2 s; the page is usable throughout.
2. **Hover:** raycast; hovered link block's top face lightens to `#3f6fd6` and edges
   whiten; its callout line brightens; cursor becomes pointer. Hovering a callout label
   does the same. Decorative blocks never react or capture clicks; the front-most hit
   wins (raycast order), so the block you see is the block you get.
3. **Dive (click on a block, its label, or Enter on a focused label):** callouts fade;
   camera flies to just above the block's top-face centre, looking down, ~0.9 s ease-in;
   a full-screen overlay in the block's top colour fades in over the last ~0.3 s.
   - In-page sections (Work, Experience, Contact): with the overlay opaque, jump (no
     smooth scroll) to the section, update the URL hash, reset the camera to 3D, then
     fade the overlay out (~0.5 s) to reveal the section.
   - About: set a session flag and navigate to `about.html`; that page starts with the
     same overlay colour and fades it out on load when the flag is present.
   - Back button / returning to the top restores the normal 3D view.
4. **2D / 3D toggle:** two buttons "2D" "3D" (`aria-pressed`) at the bottom bar next to
   "currently…". 2D animates (~0.8 s) to the top-down tile view (heights ≈ 0), hides
   callouts, shows each link tile's title on the tile; tiles are still clickable (dive
   works from 2D). 3D animates back. Hidden when the 3D scene isn't active.

### Keyboard and screen readers

- The four section links stay real `<a>` elements in reading order (Work, Experience,
  About, Contact): the callout labels, positioned over the canvas at each block's
  projected top-centre with a leader line (overlay SVG), recomputed on resize and during
  movements. Focus on a label = hover state on its block; Enter = dive.
- Canvas is `aria-hidden`. The 2D/3D buttons are labelled ("Flat view", "3D view").
- Visible focus ring on labels and toggle buttons (white on the hero).

### Performance

- Render on demand: animate only during unfold/toggle/dive or while hover state changes;
  otherwise idle (no continuous loop). Pause when the hero is off-screen.
- `devicePixelRatio` capped at 2. Dispose on context loss and fall back to SVG.
- three.js is imported as soon as the eligibility check passes (see Load sequence).

### Load sequence (Claude's call, after the builder check)

- An inline check in `<head>` decides early whether the 3D hero is *eligible*: WebGL
  context obtainable, `(min-width: 960px) and (min-height: 720px)`,
  `(hover: hover) and (pointer: fine)`, and no reduced motion. Eligible pages get
  `html.hero-3d-pending`: the SVG blocks and callouts start invisible (no SVG entrance),
  the hero text, bottom row and labels' links are present immediately.
- three.js is imported right away (not after `load`). If the scene is ready within
  **1.5 s** of first paint, play the full unfold.
- If it is not ready by 1.5 s (slow connection) or the import fails: drop
  `hero-3d-pending`, play the normal SVG entrance. If three.js arrives later, crossfade
  (~0.4 s) from the SVG straight to the 3D scene in its final 3D state, no unfold.
- If the visitor has scrolled the hero out of view by then, swap silently with no
  animation. If a label has focus, it keeps focus (labels are the same elements in both
  modes, see below).

### Labels in 3D (Claude's call)

- The four section links are the existing `a.blk-link` elements in the SVG overlay layer,
  reused: in 3D mode the SVG keeps only its link layer (callout lines, dots, labels), and
  script moves each dot/leader start to the block's projected top-centre every frame of a
  movement. The silhouette hit polygons are not used in 3D (canvas raycasting handles
  pointer input). Hidden-but-present during the unfold/dive (opacity/visibility, never
  removed), so focus and Tab order are unchanged.
- Existing SVG-hero tests that encode SVG-only details are re-pointed at the fallback
  (they run with reduced motion, which forces the SVG hero); new 3D tests cover 3D mode.
  Editing those tests is expected, not a regression.

### Touch devices (Claude's call)

- The eligibility check requires a fine pointer with hover, so touch tablets (including
  iPads in landscape) keep the SVG + list hero, matching "phones/tablets keep the SVG".

### Reference frames

- Captures of the reference behaviour are in
  `/private/tmp/claude-501/-Users-ibrahimtarek-Downloads-Ibrahim-s-Resume/ca29047e-41c2-48e0-aae8-e6bb11dcfba8/scratchpad/tuba-live/`
  (`contact.png` is all frames on one sheet; scratch storage, may be cleared). In the
  flat state the grid faces the viewer nearly square-on (tiles read as squares, not
  diamonds); the swing rotates and tilts to the isometric view. Do the same, with the
  link tiles' titles printed on the flat tiles.

## Testing

Playwright (Chromium headless has WebGL via SwiftShader):
- 3D active at 1280×800: canvas present, SVG blocks hidden, hero has `data-mode="3d"`.
- Unfold finishes: callouts visible after ≤ 3 s.
- Each label's dive lands correctly: Work/Experience/Contact → section in view below the
  nav, hash set, overlay gone; About → `about.html`, overlay fades out there.
- Clicking each block at its projected top-centre (exposed via the label's anchor point)
  dives into that block, not a neighbour.
- 2D/3D toggle switches `data-mode`, `aria-pressed`, hides/shows callouts; diving from 2D works.
- Keyboard: Tab order Work, Experience, About, Contact, then the toggle; Enter dives.
- Fallbacks: reduced motion → no canvas, SVG hero intact; vendor file blocked (route
  abort) → SVG hero intact, no console errors; 375px → SVG + list, no canvas.
- Existing suites stay green.

## Left to the builder

Exact camera distances/angles/FOV, easing curves, overlay colour per block, how labels
avoid overlapping during the swing, the tile title styling in 2D, file split inside
`hero3d.js`, three.js version (latest stable at build time, pinned).
