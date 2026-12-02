# Portfolio redesign: calm one-colour look, project carousel, About page

Date: 2026-12-02
Site source: `portfolio/` (deployed separately to the `Ibrahimtareq952001.github.io` repo)

## Intent

Ibrahim (fresh Computer & Systems Engineering graduate, co-founder and only engineer at
Daleelak, job hunting for software engineering roles) wants a portfolio that feels as
attractive and distinctive as the sites he admires, while still letting a recruiter get
the facts in seconds.

Two references shaped this:

- **arcmarumo.com**: he liked the *project carousel* (one project centred, neighbours at
  the edges, move with arrows). Its dark cinematic film/HUD mood was dropped in favour of:
- **tubaozkan.com/about**: the look to follow. Light, calm, one colour (deep blue
  `#0040a1` on pale ice-blue `#eff6fb`, secondary text is the same blue faded),
  Manrope, big tightly-tracked headline (60px, `-0.045em`), short punchy statement lines,
  sparse pages, quiet motion. A separate About page tells the person's story.

He also asked for an About page with "everything about me" and his story, written by
Claude from the material already available (résumés, old portfolio PDF, GitHub, Medium).
He approved the story text below as written.

Take inspiration from both references; do not copy their branding, logos, copy or exact
layouts.

## Goals

1. Restyle the whole site to the calm one-colour look (light default, matching dark mode).
2. Replace the stacked project list with a carousel whose frames show each project's
   architecture as a large animated diagram (no screenshots exist).
3. Add `about.html` with the story, a timeline, and personal details.
4. Keep `data.js` the single place to edit content.

## Non-goals

- No framework, bundler or build step. Plain HTML, CSS, JS, as today.
- No loading screen, sound, custom cursor, film grain, timecode, or smooth-scroll library.
- No deploy to the live `github.io` repo as part of this work (that's a separate step he
  triggers).
- No changes to the LaTeX résumé.

## Anti-goals (would be a failure even if it works)

- A recruiter can't see name, role and current job within the first screen.
- Projects are only reachable by operating the carousel (content must not be hidden behind
  interaction: description, stack and links are visible for the centred project, and all
  slides are reachable by keyboard, swipe, buttons and screen reader).
- Anything moves for visitors with `prefers-reduced-motion: reduce`.
- Secondary text fails WCAG AA contrast (the faded-blue style makes this an easy mistake).
- Content drifts from the résumé: claiming Daleelak has launched, adding grade or military
  service, or listing security tools/skills.

## Constraints

- GitHub Pages static hosting; site must work by opening files from a static server.
- `og:url`, `og:image`, `canonical` must stay absolute `https://ibrahimtareq952001.github.io/…`.
- Existing behaviour to keep: theme follows system until the visitor toggles, choice saved in
  `localStorage`, set before first paint (no flash); mobile menu; skip link; active section
  in nav; inline SVG icon sprite (no icon fonts); résumé download.
- `script.js` currently assumes every home-page element exists. A second page sharing it
  would throw. Rendering must be guarded per page (or split into shared + per-page scripts).

## Approach

Considered:

1. **Restyle the existing static site in place, add a carousel module and `about.html`
   (chosen).** Builds on what's there, keeps `data.js`, no build step, same deploy.
2. Rebuild in React + Vite like the Tuba reference. Rejected: adds a build pipeline to a
   GitHub Pages site for no user-visible gain.
3. Put the About story on the home page. Rejected: makes the recruiter page long again.

## Design

### Visual system

- **Font:** Manrope (Google Fonts, weights 400/500/600/700/800) replaces IBM Plex Sans.
- **Type scale (from the reference):** display ~60px desktop (fluid down to ~38px on
  phones), line-height 1.1, tracking `-0.045em`; section headings ~40px; statement lines
  `clamp(24px, 2.9vw, 32px)`; body 18px / 1.4, weight 500; UI 16px; labels 13px.
- **Colour, light:** background `#eff6fb`; ink `#0040a1` for text, links, rules, diagram
  strokes; surfaces a slightly lighter/whiter tint; borders = ink at ~20% alpha.
  Secondary text is the ink faded, **but must reach ≥ 4.5:1 on the background**
  (50% alpha does not; expect ~70% or a solid mid-blue).
- **Colour, dark:** deep navy background, ice-blue ink (roughly the light palette inverted),
  same one-colour rule and same contrast requirement. Builder picks exact values.
- No other accent colours anywhere (drop the sea-blue `#0b6a8c` / `#66bfe2`).
- Favicons (“IT” mark) recoloured to the new blue. `theme-color` metas updated.
- `og.png` regenerated in the new palette if practical; not blocking.

### Motion

- Sections fade and rise in once when scrolled into view (IntersectionObserver).
- Carousel diagram animation (below).
- All motion off under `prefers-reduced-motion: reduce`: everything renders in its final
  state.

### Home page (`index.html`)

Order: nav, hero, Work (carousel + more projects), Experience, Skills, Education, Contact,
footer.

**Nav:** name mark left; links Work, Experience, About (→ `about.html`), Contact; theme
toggle; Résumé download. Mobile menu as today.

**Hero** (replaces the current hero and removes the "What I'm working on" panel):

```text
Ibrahim Tareq
Software engineer who builds
the systems underneath.

Co-founder & founding engineer @ Daleelak
Computer & Systems Engineering, Alexandria University '26
Alexandria, Egypt · open to relocation
GitHub ↗   LinkedIn ↗   Medium ↗   Email
```

The headline line is Claude's call; Ibrahim hasn't objected. Keep it easy to change.

**Work carousel.** Each section opens with a short statement line under its heading
(Claude writes these from the résumé, e.g. Work: “Six systems, from the database up.”).

```text
 Work                                            02 / 06
  ┌ ─ ─ ┐ ┌──────────────────────────────────┐ ┌ ─ ─ ┐
     ·    │ IoT Weather Station        2025   │    ·
          │ Distributed systems, streaming    │
          │                                   │
          │ [10 stations]→[Kafka]→[Streams]→… │
          │      ●──────────▶                 │
  └ ─ ─ ┘ └──────────────────────────────────┘ └ ─ ─ ┘
    ←   Ten weather stations stream readings into…   →
        Built with Java, Kafka, Kubernetes   GitHub ↗
```

- Slides = `PROJECTS` in `data.js` (6). Every project gets a `flow`; add one to the NLP labs:
  `Raw text → Tokenizer → { PyTorch models, "classifier, NER, NMT" } → { Q-LoRA, "Qwen 1.5B" } → DPO`
  (exact wording is the builder's call within those facts).
- Centred slide full strength; neighbours peek in at the edges, dimmed and slightly
  smaller. On narrow screens (< ~720px) one slide fills the width; neighbours may peek by a
  few pixels as a swipe hint.
- Navigation: prev/next buttons, counter `NN / 06`, swipe/trackpad, and ← → keys while
  focus is inside the carousel (not global, so page keyboard use isn't hijacked). Clicking
  a dimmed neighbour centres it. Ends don't wrap; buttons disable at the ends.
- Recommended mechanism: native horizontal `scroll-snap` track (free swipe/trackpad
  support), with JS for buttons, keys, counter and "which slide is
  active". Builder may choose otherwise if it meets the behaviour above.
- Accessibility: region with `aria-roledescription="carousel"` and a label; slides with
  `aria-roledescription="slide"` and `aria-label="2 of 6: <title>"`; counter in a polite
  live region; inactive slides' links remain reachable (or the carousel moves to the
  focused slide).
- Below the frame, for the active slide: description, “Built with …” stack, links (or
  “Course project, source not public”). Either inside each slide or a single caption area
  updated on change; must be in the DOM for every project once rendered, so screen readers
  get all of it.
- **Rendering stays JS-from-`data.js`, as today (Claude's call).** "Works without JS" is not
  a goal: the existing `<noscript>` note pointing to the PDF stays (add one to
  `about.html`). No static duplication of content, no pre-render script.
- **Dimmed neighbours (Claude's call):** only the frame and diagram are dimmed; the caption
  text (description, stack, links) is shown for the active slide only, so no visible text
  ever sits below 4.5:1. Moving keyboard focus into a slide centres it.
- **Diagram:** inline SVG generated from `flow`. Nodes are thin-stroked rounded rects with
  the step name and optional note; connected by lines with arrowheads; ink colour only.
  When a slide becomes active, nodes and connectors draw in left to right
  (stroke-dashoffset), then a small dot travels along the connectors on a loop. Animation
  pauses for inactive slides and when the carousel is off-screen. Desktop: horizontal;
  narrow screens: vertical (top to bottom). Readable by screen readers as an ordered list
  (keep an `<ol>` or equivalent `aria-label`/title text).
- `MORE_PROJECTS` stays as a compact list under the carousel.

**Experience:** same content from `EXPERIENCE`. Daleelak's `flow` uses the same SVG
renderer as the carousel (static, or draws once on scroll-in; builder's call).

**Skills, Education (with certifications), Contact:** same content, restyled. Contact keeps
what it has today.

### About page (`about.html`)

Same nav, footer, theme handling, fonts and styles. Own `<title>`, description, canonical
and OG tags (absolute URLs; `og:image` may reuse `og.png`).

Content lives in `data.js` as a new `ABOUT` object (statement, story paragraphs, timeline,
interests, languages) so it is edited the same way as the rest.

Layout top to bottom:

1. **Statement** (display size): *I love the moment an architecture stops being a diagram
   and starts running.*
2. **Story** (approved text, keep wording):

   > It started with Linux. In 2017 I started using it, and it taught me to look
   > underneath: how processes, networks and file systems actually behave. I still write
   > about it, and these days I'm on macOS for the same Unix reasons.
   >
   > That curiosity took me into security first. In the summer of 2024 I interned at
   > Arabian Academy Security, doing risk assessments, SIEM log analysis and penetration
   > testing, and I wrote up a ransomware investigation lab on Medium. I learned how
   > systems fail and how they get attacked, and I realised I'd rather be the one building
   > them.
   >
   > At Alexandria University (Computer & Systems Engineering, 2021–2026) I went after the
   > foundations: a stream-processing pipeline on Kafka and Kubernetes, a seismic solver
   > parallelised with MPI, a compiler front end built up from regular expressions, and a
   > Spark data warehouse that ran queries 19.5× faster than MySQL. For my graduation
   > project I led the team as system architect on Cloud Deploy, a self-hosted,
   > Heroku-style deployment platform.
   >
   > In October 2026 I co-founded Daleelak with a business partner and two accountants.
   > I'm its only engineer, building a cloud ERP and e-invoicing system for small
   > businesses in Saudi Arabia. It's software where correctness isn't optional: every
   > invoice is signed, chained to the one before it, and reported to the tax authority.
   >
   > Now I'm looking for a software engineering role where I can own real systems end to
   > end. I'm based in Alexandria and ready to relocate.

   “Medium” links to the BlueSky Ransomware lab post:
   `https://medium.com/@ibrahimtarek_20588/bluesky-ransomware-blue-team-lab-c2829ac2e804`.
   “Daleelak” and “Cloud Deploy” may link to the home page's Experience / Work.

3. **Timeline:** a thin vertical line with dated entries, newest first or oldest first
   (builder's call; oldest first reads as a story):

   | When | Entry |
   | --- | --- |
   | 2017 | Started using Linux |
   | Sep 2021 | Started Computer & Systems Engineering, Alexandria University |
   | Jun – Sep 2024 | Cyber security intern, Arabian Academy Security |
   | Aug 2024 | Wrote *BlueSky Ransomware Blue Team Lab* on Medium |
   | Dec 2024 | Microsoft Full Stack Developer certificate |
   | Jul 2025 | IT intern at Ezz Al Dekheila Steel (EZDK); Linux Administration I & II at ITI |
   | 2025 – 2026 | Graduation project: Cloud Deploy, team lead & system architect |
   | Jun 2026 | Graduated |
   | Oct 2026 | Co-founded Daleelak, founding software engineer |
   | Now | Open to software engineering roles, ready to relocate |

4. **Off the clock:** Linux (enthusiast since 2017); Writing (Linux and security write-ups
   on Medium and GitHub, with links); Practice (LeetCode, HackerRank, Codewars).
5. **Languages:** Arabic (native), English (professional, B2).
6. **Closing line + contact links**, same as the home page's contact.

Not included: photo/avatar (`profile.png` is a cartoon), grade, military service, security
tools or skills lists, the ethical-hacking course.

### Files

- `index.html`: new hero, nav, Work section markup, font link, metas.
- `about.html`: new.
- `styles.css`: rewritten tokens and components for the new system; shared by both pages.
- `script.js`: guarded per-page rendering; carousel; SVG diagram renderer; reveal-on-scroll;
  existing theme/menu/active-section logic kept.
- `data.js`: NLP `flow`; `ABOUT` object; header comment updated; graduation project
  renamed (below).

- `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`: recoloured.
- `README.md`: structure table updated (about page, carousel, no more IBM Plex).

### Graduation project naming (Ibrahim's decision)

Use **Cloud Deploy** everywhere on the site, matching the newer tailored résumés
(`resume_Amazon_SDE1.tex`, `resume_Bask_FullStack.tex`) and the `CloudDeploy` repo, not
"Contabo Cloud Portal". In `PROJECTS`: title "Cloud Deploy"; area "Graduation project,
team lead & system architect"; description rewritten from those résumés: a self-hosted,
Heroku/Vercel-style deployment platform that deploys client apps on every Git push;
three-plane architecture; 33-table multi-tenant PostgreSQL schema with three-tier RBAC
(admin, reseller, client), isolated billing and quotas; a 12-service Docker Compose stack.
Keep the existing flow and links. It is accepted that the site differs from the main
`resume.tex` here.

## Left to the builder

Exact dark palette and faded-ink values (within the contrast rule), spacing scale, the
statement lines for each section, diagram geometry and timing, carousel implementation
details, timeline order, whether the caption lives inside each slide, og.png regeneration.

## Verification

Serve `portfolio/` locally and check, in a real browser (Playwright screenshots are fine):
both themes; widths ~375px, ~768px, ~1280px; keyboard-only use of the carousel and nav;
reduced-motion mode shows static diagrams; no console errors on either page; every
project's description and links reachable; contrast of secondary text ≥ 4.5:1.
