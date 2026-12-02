// =============================================================
//  Renders the content in data.js into whichever page is open,
//  and wires up the interactions (theme, menu, active section).
//  `esc` and `inlineLinks` come from util.js, `renderFlow` from diagram.js.
// =============================================================

const $ = (id) => document.getElementById(id);
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"></use></svg>`;

const stack = (items) =>
  items && items.length
    ? `<p class="stack"><span class="stack__label">Built with</span> ${items.map(esc).join(", ")}</p>`
    : "";

/* ---------- Hero ---------- */

if ($("heroScene")) {
  $("heroHeadline").textContent = HERO.headline;
  $("heroFacts").innerHTML = HERO.facts.map((f) => `<li>${esc(f)}</li>`).join("");
  $("heroNow").innerHTML = `<span class="hero__now-mark" aria-hidden="true"></span>currently: ${esc(HERO.now)}`;
  $("heroScene").innerHTML = renderHeroScene(HERO.sections);
  // On phones the labels are hidden, so frame just the blocks.
  const sceneSvg = $("heroScene").querySelector("svg");
  const wideView = sceneSvg.getAttribute("viewBox");
  const narrow = matchMedia("(max-width: 959px), (max-height: 719px)");
  const frameScene = () => sceneSvg.setAttribute("viewBox", narrow.matches ? "290 88 620 540" : wideView);
  narrow.addEventListener("change", frameScene);
  frameScene();
  $("heroList").innerHTML = HERO.sections
    .map(
      (s) =>
        `<li><a href="${esc(s.href)}"><span class="hero__list-title">${esc(s.title)}</span><span class="hero__list-text">${esc(s.text)}</span></a></li>`
    )
    .join("");

  // The nav turns transparent with light text while it sits over the dark hero.
  const nav = $("nav");
  const hero = $("top");
  let raf = 0;
  const sync = () => {
    raf = 0;
    nav.classList.toggle("is-over-hero", hero.getBoundingClientRect().bottom > nav.offsetHeight + 40);
  };
  window.addEventListener("scroll", () => raf || (raf = requestAnimationFrame(sync)), { passive: true });
  sync();
}

/* ---------- Experience ---------- */

if ($("experienceList")) {
  $("experienceList").innerHTML = EXPERIENCE.map(
    (e) => `
  <article class="entry">
    <div class="entry__head">
      <h3 class="entry__role">${esc(e.role)}</h3>
      <p class="entry__date">${esc(e.date)}</p>
    </div>
    <p class="entry__org"><strong>${esc(e.org)}</strong>${e.orgNote ? `, ${esc(e.orgNote)}` : ""}<span class="entry__place">${esc(e.place)}</span></p>
    ${e.summary ? `<p class="entry__summary">${esc(e.summary)}</p>` : ""}
    ${e.flow ? renderFlow(e.flow, { orientation: "horizontal", label: `How an invoice is issued at ${e.org}` }) : ""}
    <ul class="entry__points">${e.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
    ${stack(e.stack)}
  </article>`
  ).join("");
}

/* ---------- Work carousel ---------- */

function projectLinks(p) {
  if (!p.links.length) return `<p class="slide__links"><span class="slide__private">Course project, source not public</span></p>`;
  return `<p class="slide__links">${p.links
    .map(
      (l) =>
        `<a class="text-link" href="${esc(l.url)}" target="_blank" rel="noopener">${icon("github")}${esc(l.label)}<span class="sr-only"> for ${esc(p.title)} on GitHub</span></a>`
    )
    .join("")}</p>`;
}

if ($("workCarousel")) {
  const n = PROJECTS.length;
  $("workCarousel").innerHTML = `
  <div class="carousel" role="region" aria-roledescription="carousel" aria-label="Projects">
    <div class="carousel__bar">
      <span class="carousel__counter" data-carousel-counter aria-live="polite"></span>
      <button class="icon-btn" type="button" data-carousel-prev aria-label="Previous project">${icon("prev")}</button>
      <button class="icon-btn" type="button" data-carousel-next aria-label="Next project">${icon("next")}</button>
    </div>
    <div class="carousel__track" tabindex="0" aria-label="Projects, use the left and right arrow keys to move">
      ${PROJECTS.map(
        (p, i) => `
      <article class="slide" aria-roledescription="slide" aria-label="${i + 1} of ${n}: ${esc(p.title)}">
        <div class="slide__frame">
          <header class="slide__head">
            <h3 class="slide__title">${esc(p.title)}</h3>
            <p class="slide__year">${esc(p.year)}</p>
            <p class="slide__area">${esc(p.area)}</p>
          </header>
          <div class="slide__diagram">${renderFlow(p.flow, { orientation: "horizontal", label: `How ${p.title} works` })}</div>
        </div>
        <div class="slide__caption">
          <p class="slide__desc">${esc(p.description)}</p>
          ${stack(p.stack)}
          ${projectLinks(p)}
        </div>
      </article>`
      ).join("")}
    </div>
  </div>`;
  const carousel = $("workCarousel").querySelector(".carousel");
  // Only the centred project's diagram plays.
  carousel.addEventListener("slidechange", (e) => {
    carousel.querySelectorAll(".slide").forEach((s, k) =>
      s.querySelector(".flow").classList.toggle("is-playing", k === e.detail.index)
    );
  });
  initCarousel(carousel);

  // Pause the travelling dot while the carousel is off-screen.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => carousel.classList.toggle("is-offscreen", !en.isIntersecting)).observe(carousel);
  }
}

/* ---------- Smaller projects ---------- */

if ($("moreList")) {
  $("moreList").innerHTML = MORE_PROJECTS.map(
    (p) => `
  <li>
    ${
      p.url
        ? `<a class="more__name" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)}${icon("external")}</a>`
        : `<span class="more__name">${esc(p.title)}</span>`
    }
    <span class="more__desc">${esc(p.description)}</span>
  </li>`
  ).join("");
}

/* ---------- Skills, certifications ---------- */

if ($("skillList")) {
  $("skillList").innerHTML = SKILLS.map(
    (s) => `<div class="skills__row"><dt>${esc(s.group)}</dt><dd>${s.items.map(esc).join(", ")}</dd></div>`
  ).join("");
}

if ($("certList")) {
  $("certList").innerHTML = CERTIFICATIONS.map(
    (c) => `<li><span class="certs__name">${esc(c.name)}</span><span class="certs__meta">${esc(c.issuer)}, ${esc(c.date)}</span></li>`
  ).join("");
}

/* ---------- About page ---------- */

if ($("aboutStatement")) {
  $("aboutStatement").textContent = ABOUT.statement;
  $("aboutStory").innerHTML = ABOUT.story.map((p) => `<p>${inlineLinks(p)}</p>`).join("");
  $("aboutTimeline").innerHTML = ABOUT.timeline
    .map((t) => `<li><time>${esc(t.when)}</time><p>${esc(t.what)}</p></li>`)
    .join("");
  $("aboutInterests").innerHTML = ABOUT.interests
    .map((i) => `<div class="skills__row"><dt>${esc(i.name)}</dt><dd>${inlineLinks(i.text)}</dd></div>`)
    .join("");
  $("aboutLanguages").innerHTML = ABOUT.languages
    .map((l) => `<div class="skills__row"><dt>${esc(l.name)}</dt><dd>${esc(l.level)}</dd></div>`)
    .join("");
  $("aboutClosing").textContent = ABOUT.closing;
}

if ($("year")) $("year").textContent = new Date().getFullYear();

/* ---------- Theme ---------- */

(function theme() {
  const root = document.documentElement;
  const btn = document.getElementById("themeToggle");
  const use = btn.querySelector("use");

  function sync() {
    const dark = root.dataset.theme === "dark";
    use.setAttribute("href", dark ? "#i-sun" : "#i-moon");
    btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  }

  btn.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
    sync();
  });

  // Follow the system setting until the visitor picks a theme themselves.
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    if (localStorage.getItem("theme")) return;
    root.dataset.theme = e.matches ? "dark" : "light";
    sync();
  });

  sync();
})();

/* ---------- Mobile menu ---------- */

(function menu() {
  const btn = document.getElementById("navMenu");
  const links = document.getElementById("navLinks");

  function set(open) {
    links.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  btn.addEventListener("click", () => set(!links.classList.contains("is-open")));
  links.addEventListener("click", (e) => e.target.closest("a") && set(false));
  document.addEventListener("keydown", (e) => e.key === "Escape" && set(false));
})();

/* ---------- Current section in the nav ---------- */

(function activeSection() {
  if (!("IntersectionObserver" in window)) return;
  const links = new Map(
    [...document.querySelectorAll('.nav__links a[href^="#"]')].map((a) => [a.getAttribute("href").slice(1), a])
  );
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a, id) => {
          if (id === en.target.id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  links.forEach((_, id) => {
    const el = document.getElementById(id);
    if (el) obs.observe(el);
  });
})();

/* ---------- Nav border once the page scrolls ---------- */

(function navShadow() {
  const nav = $("nav");
  if (!nav) return;
  const sync = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", sync, { passive: true });
  sync();
})();

/* ---------- Diagrams: fit to the space, play when seen ---------- */

// A diagram runs left to right only if its smallest text (12.5px notes) stays
// at least 10.5px once scaled to fit; otherwise it runs top to bottom.
const MIN_DIAGRAM_SCALE = 10.5 / 12.5;

const flowSlots = [
  ...[...document.querySelectorAll("#workCarousel .slide")].map((slide, k) => ({
    fig: slide.querySelector(".flow"),
    steps: PROJECTS[k].flow,
    label: `How ${PROJECTS[k].title} works`,
  })),
  ...[...document.querySelectorAll("#experience .entry")]
    .map((entry, k) => ({ fig: entry.querySelector(".flow"), e: EXPERIENCE[k] }))
    .filter((x) => x.fig)
    .map(({ fig, e }) => ({ fig, steps: e.flow, label: `How an invoice is issued at ${e.org}` })),
];

// Experience diagrams wait, undrawn, until half of one is on screen.
const waitObs =
  "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries) =>
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            en.target.classList.replace("is-waiting", "is-playing");
            waitObs.unobserve(en.target);
          }),
        { threshold: 0.5 }
      )
    : null;
if (waitObs) {
  document.querySelectorAll("#experience .flow").forEach((f) => {
    f.classList.add("is-waiting");
    waitObs.observe(f);
  });
}

function fitFlows() {
  flowSlots.forEach((slot) => {
    const host = slot.fig.parentElement;
    const fits = host.clientWidth >= layoutFlow(slot.steps, "horizontal").width * MIN_DIAGRAM_SCALE;
    const orientation = fits ? "horizontal" : "vertical";
    if (slot.fig.dataset.orientation === orientation) return;

    const tmp = document.createElement("div");
    tmp.innerHTML = renderFlow(slot.steps, { orientation, label: slot.label });
    const fig = tmp.firstElementChild;
    const state = ["is-playing", "is-waiting"].filter((c) => slot.fig.classList.contains(c));
    fig.classList.add(...state);
    if (waitObs && state.includes("is-waiting")) {
      waitObs.unobserve(slot.fig);
      waitObs.observe(fig);
    }
    slot.fig.replaceWith(fig);
    slot.fig = fig;
  });
}

fitFlows();
let fitTimer;
window.addEventListener("resize", () => {
  clearTimeout(fitTimer);
  fitTimer = setTimeout(fitFlows, 120);
});

/* ---------- Sections fade in once ---------- */

(function reveal() {
  if (!("IntersectionObserver" in window)) return;
  const items = document.querySelectorAll(".section > .wrap");
  const obs = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        obs.unobserve(en.target);
      }),
    { rootMargin: "0px 0px -10% 0px" }
  );
  items.forEach((el) => {
    el.classList.add("reveal");
    obs.observe(el);
  });
})();

/* ---------- Arriving from a dive: fade the block's blue away ---------- */

if (document.documentElement.classList.contains("dive-in")) {
  try { sessionStorage.removeItem("dive"); } catch (e) {}
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove("dive-in")));
}
