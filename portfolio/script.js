// =============================================================
//  Renders the content in data.js and wires up the few interactions
//  (theme, mobile menu, active section in the nav).
// =============================================================

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"></use></svg>`;

/* ---------- Building blocks ---------- */

// A left-to-right diagram of how a system works. Read as a list by screen readers.
function flow(steps, label) {
  if (!steps || !steps.length) return "";
  const items = steps
    .map((s) => (typeof s === "string" ? { name: s } : s))
    .map(
      (s) => `<li class="flow__step"><span class="flow__name">${esc(s.name)}</span>${
        s.note ? `<span class="flow__note">${esc(s.note)}</span>` : ""
      }</li>`
    )
    .join("");
  return `<ol class="flow" aria-label="${esc(label)}">${items}</ol>`;
}

const stack = (items) =>
  items && items.length
    ? `<p class="stack"><span class="stack__label">Built with</span> ${items.map(esc).join(", ")}</p>`
    : "";

/* ---------- Experience ---------- */

document.getElementById("experienceList").innerHTML = EXPERIENCE.map(
  (e) => `
  <article class="entry">
    <div class="entry__head">
      <h3 class="entry__role">${esc(e.role)}</h3>
      <p class="entry__date">${esc(e.date)}</p>
    </div>
    <p class="entry__org"><strong>${esc(e.org)}</strong>${e.orgNote ? `, ${esc(e.orgNote)}` : ""}<span class="entry__place">${esc(e.place)}</span></p>
    ${e.summary ? `<p class="entry__summary">${esc(e.summary)}</p>` : ""}
    ${flow(e.flow, `How an invoice is issued at ${e.org}`)}
    <ul class="entry__points">${e.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
    ${stack(e.stack)}
  </article>`
).join("");

/* ---------- Projects ---------- */

document.getElementById("projectList").innerHTML = PROJECTS.map(
  (p) => `
  <article class="project">
    <div class="project__head">
      <h3 class="project__title">${esc(p.title)}</h3>
      <p class="project__year">${esc(p.year)}</p>
    </div>
    <p class="project__area">${esc(p.area)}</p>
    <p class="project__desc">${esc(p.description)}</p>
    ${flow(p.flow, `How ${p.title} works`)}
    ${stack(p.stack)}
    <p class="project__links">${
      p.links.length
        ? p.links
            .map(
              (l) =>
                `<a class="text-link" href="${esc(l.url)}" target="_blank" rel="noopener">${icon("github")}${esc(l.label)}<span class="sr-only"> for ${esc(p.title)} on GitHub</span></a>`
            )
            .join("")
        : `<span class="project__private">Course project, source not public</span>`
    }</p>
  </article>`
).join("");

document.getElementById("moreList").innerHTML = MORE_PROJECTS.map(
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

/* ---------- Skills, certifications ---------- */

document.getElementById("skillList").innerHTML = SKILLS.map(
  (s) => `<div class="skills__row"><dt>${esc(s.group)}</dt><dd>${s.items.map(esc).join(", ")}</dd></div>`
).join("");

document.getElementById("certList").innerHTML = CERTIFICATIONS.map(
  (c) => `<li><span class="certs__name">${esc(c.name)}</span><span class="certs__meta">${esc(c.issuer)}, ${esc(c.date)}</span></li>`
).join("");

document.getElementById("year").textContent = new Date().getFullYear();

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
    [...document.querySelectorAll(".nav__links a")].map((a) => [a.getAttribute("href").slice(1), a])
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
