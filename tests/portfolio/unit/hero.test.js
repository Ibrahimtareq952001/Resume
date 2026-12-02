const test = require("node:test");
const assert = require("node:assert/strict");
const { isoPoint, blockFaces, renderHeroScene, SCENE_BLOCKS } = require("../../../portfolio/hero.js");
const { HERO } = require("../../../portfolio/data.js");

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≈ ${b}`);

test("isoPoint puts the origin at the scene anchor", () => {
  assert.deepEqual(isoPoint(0, 0, 0), [600, 250]);
});

test("isoPoint axes: x right-down, y left-down, z up by 44", () => {
  const [x0, y0] = isoPoint(0, 0, 0);
  const [x1, y1] = isoPoint(1, 0, 0);
  const [x2, y2] = isoPoint(0, 1, 0);
  const [x3, y3] = isoPoint(0, 0, 1);
  assert.ok(x1 > x0 && y1 > y0);
  assert.ok(x2 < x0 && y2 > y0);
  close(x3, x0);
  close(y0 - y3, 44);
});

test("blockFaces: the front corner of the top is shared by both side faces", () => {
  const f = blockFaces({ x: 1, y: 2, w: 2, d: 1, h: 3 });
  const corner = JSON.stringify(isoPoint(3, 3, 3));
  for (const face of [f.top, f.left, f.right]) assert.equal(face.length, 4);
  assert.ok(f.top.map(JSON.stringify).includes(corner));
  assert.ok(f.left.map(JSON.stringify).includes(corner));
  assert.ok(f.right.map(JSON.stringify).includes(corner));
});

test("scene has four linked blocks in Work, Experience, About, Contact order", () => {
  const svg = renderHeroScene(HERO.sections);
  const hrefs = [...svg.matchAll(/<a class="blk-link" href="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(hrefs, ["#work", "#experience", "about.html", "#contact"]);
  assert.match(svg, /aria-label="Work: Six systems, from the database up\."/);
});

test("scene escapes text", () => {
  const sections = HERO.sections.map((s, i) => (i ? s : { ...s, title: "<x>" }));
  const svg = renderHeroScene(sections);
  assert.match(svg, /&lt;x&gt;/);
  assert.ok(!svg.includes("<x>"));
});

test("blocks are painted back to front", () => {
  const depths = [...renderHeroScene(HERO.sections).matchAll(/data-depth="([-\d.]+)"/g)].map((m) => Number(m[1]));
  assert.equal(depths.length, SCENE_BLOCKS.length);
  for (let i = 1; i < depths.length; i++) assert.ok(depths[i] >= depths[i - 1], `depth ${i}`);
});

test("every block fits inside the 1200×720 viewBox", () => {
  for (const b of SCENE_BLOCKS) {
    const f = blockFaces(b);
    for (const [x, y] of [...f.top, ...f.left, ...f.right]) {
      assert.ok(x >= 0 && x <= 1200 && y >= 0 && y <= 720, `${JSON.stringify(b)} → ${x},${y}`);
    }
  }
});
