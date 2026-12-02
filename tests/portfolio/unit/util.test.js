const test = require("node:test");
const assert = require("node:assert/strict");
const { esc, inlineLinks } = require("../../../portfolio/util.js");

test("esc escapes the five HTML characters", () => {
  assert.equal(esc(`<a href="x">'&`), "&lt;a href=&quot;x&quot;&gt;&#39;&amp;");
});

test("inlineLinks makes external links open in a new tab", () => {
  assert.equal(
    inlineLinks("on [Medium](https://m.com/x)"),
    'on <a class="text-link" href="https://m.com/x" target="_blank" rel="noopener">Medium</a>'
  );
});

test("inlineLinks keeps internal links in the same tab", () => {
  const out = inlineLinks("[Work](index.html#work)");
  assert.match(out, /<a class="text-link" href="index.html#work">Work<\/a>/);
  assert.ok(!out.includes("target="));
});

test("inlineLinks refuses javascript: urls", () => {
  assert.ok(!inlineLinks("[x](javascript:alert(1))").includes("<a"));
});

test("inlineLinks escapes label text", () => {
  assert.match(inlineLinks("[<b>](https://a.b)"), /&lt;b&gt;/);
});
