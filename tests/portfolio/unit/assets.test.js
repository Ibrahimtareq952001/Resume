const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const dir = path.join(__dirname, "../../../portfolio");
const read = (f) => fs.readFileSync(path.join(dir, f));
// PNG width/height live in the IHDR chunk at bytes 16–23.
const pngSize = (f) => {
  const b = read(f);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};

test("favicon is the cube mark: three faces and a dot, no lettering", () => {
  const svg = read("favicon.svg").toString();
  assert.equal((svg.match(/<polygon/g) || []).length, 3);
  assert.match(svg, /<circle/);
  assert.ok(!svg.includes("<text"), "no IT monogram");
  assert.match(svg, /#123a8f/i, "hero blue background");
});

test("icon and share-card sizes", () => {
  assert.deepEqual(pngSize("favicon-32.png"), [32, 32]);
  assert.deepEqual(pngSize("apple-touch-icon.png"), [180, 180]);
  assert.deepEqual(pngSize("og.png"), [1200, 630]);
});

test("home page browser bar matches the hero", () => {
  const html = read("index.html").toString();
  const colors = [...html.matchAll(/<meta name="theme-color" content="([^"]+)"/g)].map((m) => m[1].toLowerCase());
  assert.deepEqual(colors, ["#123a8f", "#123a8f"]);
});
