const test = require("node:test");
const assert = require("node:assert/strict");
const { clampIndex, formatCounter } = require("../../../portfolio/carousel.js");

test("clampIndex keeps the index inside the slides", () => {
  assert.equal(clampIndex(-1, 6), 0);
  assert.equal(clampIndex(9, 6), 5);
  assert.equal(clampIndex(3, 6), 3);
});

test("formatCounter is 1-based and zero-padded", () => {
  assert.equal(formatCounter(0, 6), "01 / 06");
  assert.equal(formatCounter(5, 6), "06 / 06");
});
