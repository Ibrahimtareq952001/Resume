// =============================================================
//  The home hero: an isometric "server stack" drawn as SVG.
//  Four blocks are links to the page's sections, each with a
//  callout label; the rest are scenery. Pure geometry + markup.
// =============================================================

const _escHero = typeof esc === "function" ? esc : require("./util.js").esc;

const ISO = { U: 44, OX: 600, OY: 250, W: 1200, H: 720 };
// The part of the canvas the scene actually uses (blocks and labels), so the SVG has no empty band.
const VIEW = { y: 88, h: 520 };

// Grid units → SVG pixels. x runs right-down, y left-down, z up.
function isoPoint(x, y, z) {
  return [ISO.OX + (x - y) * ISO.U * 0.866, ISO.OY + (x + y) * ISO.U * 0.5 - z * ISO.U];
}

// The three visible faces of a box standing on the grid.
function blockFaces({ x, y, w, d, h }) {
  const P = isoPoint;
  return {
    top: [P(x, y, h), P(x + w, y, h), P(x + w, y + d, h), P(x, y + d, h)],
    right: [P(x + w, y, h), P(x + w, y + d, h), P(x + w, y + d, 0), P(x + w, y, 0)],
    left: [P(x, y + d, h), P(x + w, y + d, h), P(x + w, y + d, 0), P(x, y + d, 0)],
  };
}

// A 3×3 grid of racks. `link` is the index into HERO.sections; `side` is where its label goes.
const S = 2.2; // footprint
const STEP = 2.7; // footprint + aisle
const at = (i, j, h, extra = {}) => ({ x: i * STEP, y: j * STEP, w: S, d: S, h, ...extra });
const SCENE_BLOCKS = [
  at(0, 0, 3.3, { stripes: true }),
  at(1, 0, 2.3, { link: 2, side: "right", label: [900, 150] }), // About
  at(0, 1, 2.6, { link: 0, side: "left", label: [300, 190] }), // Work
  at(2, 0, 1.1),
  at(0, 2, 0.9),
  at(1, 1, 1.4, { stripes: true }),
  at(2, 1, 1.8, { link: 1, side: "right", label: [900, 420] }), // Experience
  at(1, 2, 1.5, { link: 3, side: "left", label: [300, 470] }), // Contact
  at(2, 2, 0.6, { stripes: true }),
].sort((a, b) => a.x + a.y - (b.x + b.y));

const pts = (poly) => poly.map(([x, y]) => `${+x.toFixed(1)},${+y.toFixed(1)}`).join(" ");

// Horizontal "rack" lines across both side faces.
function stripes(b) {
  let out = "";
  for (let z = 0.35; z < b.h - 0.15; z += 0.35) {
    const [a, c, e] = [isoPoint(b.x, b.y + b.d, z), isoPoint(b.x + b.w, b.y + b.d, z), isoPoint(b.x + b.w, b.y, z)];
    out += `<polyline class="blk__rack" points="${pts([a, c, e])}"/>`;
  }
  return out;
}

// Split a short line of text into lines of at most `max` characters.
function wrap(text, max) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const cur = lines[lines.length - 1];
    if (cur && (cur + " " + word).length > max) lines.push(word);
    else lines[lines.length - 1] = cur ? `${cur} ${word}` : word;
  }
  return lines;
}

// Outline of a block's visible silhouette (top + both sides): the link's click area.
function silhouette({ x, y, w, d, h }) {
  const P = isoPoint;
  return [P(x, y, h), P(x + w, y, h), P(x + w, y, 0), P(x + w, y + d, 0), P(x, y + d, 0), P(x, y + d, h)];
}

// One section link: invisible click area over its block, the dot, the leader line and the label.
function sectionLink(b, section) {
  const [dx, dy] = isoPoint(b.x + b.w / 2, b.y + b.d / 2, b.h);
  const [lx, ly] = b.label;
  const left = b.side === "left";
  const lines = wrap(section.text, 26);
  const underlineY = ly + 14 + lines.length * 25;
  const ux2 = left ? lx - 250 : lx + 250;
  const text = lines.map((l, i) => `<tspan x="${lx}" dy="${i ? 25 : 32}">${_escHero(l)}</tspan>`).join("");
  return (
    `<a class="blk-link" href="${_escHero(section.href)}" aria-label="${_escHero(`${section.title}: ${section.text}`)}" data-k="${b.link}">` +
    `<polygon class="blk-link__hit" points="${pts(silhouette(b))}"/>` +
    `<polyline class="callout__line" pathLength="1" points="${pts([[dx, dy], [lx, underlineY], [ux2, underlineY]])}"/>` +
    `<circle class="blk-link__dot" cx="${+dx.toFixed(1)}" cy="${+dy.toFixed(1)}" r="5"/>` +
    `<text class="callout" x="${lx}" y="${ly}" text-anchor="${left ? "end" : "start"}">` +
    `<tspan class="callout__title">${_escHero(section.title)}</tspan>` +
    `<tspan class="callout__text">${text}</tspan></text>` +
    `</a>`
  );
}

// The whole scene. `sections` is HERO.sections (Work, Experience, About, Contact).
// Blocks are painted back to front and hidden from assistive tech; the four links
// come after them, in reading order, so Tab visits Work, Experience, About, Contact.
function renderHeroScene(sections) {
  const blocks = SCENE_BLOCKS.map((b, i) => {
    const f = blockFaces(b);
    const k = b.link === undefined ? "" : ` data-k="${b.link}"`;
    const g =
      `<g class="blk${b.link === undefined ? "" : " blk--linked"}"${k} data-depth="${+(b.x + b.y).toFixed(2)}" style="--i:${i}">` +
      `<polygon class="blk__left" points="${pts(f.left)}"/>` +
      `<polygon class="blk__right" points="${pts(f.right)}"/>` +
      (b.stripes ? stripes(b) : "") +
      `<polygon class="blk__top" points="${pts(f.top)}"/>` +
      `</g>`;
    if (b.link === undefined) return g;
    // Mouse target in paint order, so the block drawn in front is the one you click.
    // Keyboard and screen readers use the section links below instead.
    return `<a class="blk-mouse" href="${_escHero(sections[b.link].href)}" tabindex="-1"${k}>${g}</a>`;
  });
  const links = [0, 1, 2, 3]
    .map((k) => SCENE_BLOCKS.find((b) => b.link === k))
    .map((b) => sectionLink(b, sections[b.link]))
    .join("");
  return (
    `<svg class="hero-scene" viewBox="0 ${VIEW.y} ${ISO.W} ${VIEW.h}" role="group" aria-label="Sections of this site">` +
    `<g aria-hidden="true">${blocks.join("")}</g><g class="blk-links">${links}</g></svg>`
  );
}

if (typeof module === "object" && module.exports) {
  module.exports = { isoPoint, blockFaces, renderHeroScene, SCENE_BLOCKS };
}
