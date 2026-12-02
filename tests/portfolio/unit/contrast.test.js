const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const css = fs.readFileSync(path.join(__dirname, "../../../portfolio/styles.css"), "utf8");

// Pull the colour tokens out of the first block whose selector matches.
function tokens(selectorRe) {
  const m = css.match(new RegExp(selectorRe.source + "\\s*\\{([^}]*)\\}"));
  assert.ok(m, `block ${selectorRe} not found`);
  const out = {};
  for (const name of ["bg", "surface", "ink", "ink-muted", "line"]) {
    const t = m[1].match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})\\b`));
    assert.ok(t, `--${name} must be a 6-digit hex in ${selectorRe}`);
    out[name] = t[1].toLowerCase();
  }
  return out;
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function ratio(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

const themes = { light: tokens(/:root/), dark: tokens(/\[data-theme="dark"\]/) };

for (const [name, t] of Object.entries(themes)) {
  test(`${name}: ink on bg >= 7`, () => assert.ok(ratio(t.ink, t.bg) >= 7, ratio(t.ink, t.bg).toFixed(2)));
  test(`${name}: ink-muted on bg >= 4.5`, () =>
    assert.ok(ratio(t["ink-muted"], t.bg) >= 4.5, ratio(t["ink-muted"], t.bg).toFixed(2)));
  test(`${name}: ink-muted on surface >= 4.5`, () =>
    assert.ok(ratio(t["ink-muted"], t.surface) >= 4.5, ratio(t["ink-muted"], t.surface).toFixed(2)));
}

test("light palette is the reference blue on ice", () => {
  assert.equal(themes.light.bg, "#eff6fb");
  assert.equal(themes.light.ink, "#0040a1");
});

test("no legacy sea-blue accent", () => {
  assert.ok(!/0b6a8c|66bfe2/i.test(css));
});
