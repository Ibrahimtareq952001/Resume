# Portfolio hero: isometric system blocks

Date: 2026-12-02 · Extends `2026-12-02-portfolio-redesign-design.md` (all its constraints still apply).

## Intent

Ibrahim showed a screenshot of tubaozkan.com's home hero (isometric 3D blocks on a dark
blue gradient, thin callout lines labelling blocks as site sections). It was missed in the
first design because only the reference's text and CSS could be fetched. He wants that kind
of hero. Make it his own: the blocks are "the systems underneath" (his headline), a server
stack, not a copy of Tuba's scene, copy or labels.

## Decisions (his)

- **Option A:** dark deep-blue hero on the first screen; the rest of the site stays the light
  design already built, the hero fading into it.
- Approved design: isometric blocks, four of them are links with callouts (Work, Experience,
  About, Contact); hover/focus lifts a block and brightens its callout; one entrance moment
  (blocks rise in, callouts draw), none under reduced motion; phones get the blocks scaled
  down plus a plain list of the four links; nav goes transparent with light text over the
  hero; hero text in `data.js`; sentence-case labels (no all caps).

## Approach

Plain SVG generated from data by a new `portfolio/hero.js` (pure isometric geometry,
unit-tested), like `diagram.js`. Rejected: WebGL/three.js (heavy dependency for a scene that
never rotates), CSS 3D boxes (fiddly, poor keyboard/screen-reader story).

## Design

- **Hero layout (desktop):** full first screen (`min-height: 100svh`), gradient
  `#123a8f` (top) → `#040b1e` (bottom), extending under the sticky nav. Top-left: h1
  "Ibrahim Tareq" (small) + headline at statement size (the scene, not the type, is the bold
  element). Top-right: the facts lines. Centre: the scene. Bottom-left: a small square + 
  "currently: building ZATCA e-invoicing at Daleelak". Bottom-right: GitHub, LinkedIn, Email
  icon links + "Get in touch" button (→ `#contact`).
- **Scene:** one SVG, viewBox 1200×720. ~8 blocks on an isometric grid: 4 interactive,
  the rest decorative and dimmer. Faces in three blues (top lightest), thin ice edges,
  horizontal "rack" stripes on some side faces. Each interactive block is an SVG `<a>` with
  `aria-label` "<Title>: <text>", a dot on its top face, and a leader line to its label
  (bold title + one-line text, SVG text). Labels left of the scene are right-aligned, right
  of the scene left-aligned.
- **Interaction:** hover/focus on a block or its label lifts the block 8px, brightens edges
  and the line. Focus ring visible on the block.
- **Motion:** on load, blocks rise 24px + fade in, staggered back-to-front (~90ms apart),
  then callout lines draw. `prefers-reduced-motion: reduce` → static.
- **Phones (< 720px):** labels and lines hidden; scene scales to width; below it a list of
  the four links (title + text). No horizontal overflow.
- **Nav over hero:** `.nav.is-over-hero` → transparent background, light text/icons; normal
  once the hero has scrolled away. Same in both themes; the hero itself is identical in light
  and dark theme.
- **Contrast:** all hero text ≥ 4.5:1 against the darkest-to-lightest gradient stop it sits on.
- **Data:** `HERO = { headline, facts[], now, sections: [{ title, text, href }] }` in
  `data.js`. Section copy: Work "Six systems, from the database up." (`#work`); Experience
  "The only engineer at a company I co-founded." (`#experience`); About "From Linux in 2017
  to a company of my own." (`about.html`); Contact "Résumé, email and LinkedIn."
  (`#contact`).

## Left to the builder

Exact block positions/sizes, face shades, stripe spacing, label placement, timings.

## Verification

Existing home tests keep passing (name, headline, Daleelak line in the first screen).
New: four block links go to the right places; keyboard can focus each block; reduced motion
static; phone list visible and labels hidden at 375px; no horizontal overflow; nav switches
style after scrolling past the hero; hero text contrast; screenshots reviewed.
