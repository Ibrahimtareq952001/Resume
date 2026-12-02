const test = require("node:test");
const assert = require("node:assert/strict");
const { layoutFlow, renderFlow } = require("../../../portfolio/diagram.js");

const STEPS = ["A", { name: "Kafka", note: "broker" }, "C"];
const PAD = 8;

test("horizontal layout keeps nodes in order without overlap", () => {
  const { nodes, width } = layoutFlow(STEPS, "horizontal");
  assert.equal(nodes.length, 3);
  for (let i = 0; i < nodes.length - 1; i++) {
    assert.ok(nodes[i + 1].x >= nodes[i].x + nodes[i].w + 48, `gap after node ${i}`);
  }
  const last = nodes.at(-1);
  assert.equal(width, last.x + last.w + PAD);
});

test("vertical layout stacks nodes on one centre line", () => {
  const { nodes } = layoutFlow(STEPS, "vertical");
  for (let i = 0; i < nodes.length - 1; i++) {
    assert.ok(nodes[i + 1].y >= nodes[i].y + nodes[i].h + 32, `gap after node ${i}`);
  }
  const centres = new Set(nodes.map((n) => n.x + n.w / 2));
  assert.equal(centres.size, 1);
});

test("node boxes fit their text", () => {
  const { nodes } = layoutFlow([{ name: "Elasticsearch", note: "Kibana dashboards" }], "horizontal");
  assert.ok(nodes[0].w >= "Kibana dashboards".length * 7.2);
  assert.equal(nodes[0].h, 64);
  assert.equal(layoutFlow(["x"], "horizontal").nodes[0].h, 48);
});

test("edges connect neighbouring node edges", () => {
  const h = layoutFlow(STEPS, "horizontal");
  assert.equal(h.edges.length, 2);
  h.edges.forEach((e, i) => {
    assert.equal(e.x1, h.nodes[i].x + h.nodes[i].w);
    assert.equal(e.x2, h.nodes[i + 1].x);
  });
  const v = layoutFlow(STEPS, "vertical");
  v.edges.forEach((e, i) => {
    assert.equal(e.y1, v.nodes[i].y + v.nodes[i].h);
    assert.equal(e.y2, v.nodes[i + 1].y);
  });
});

test("track starts and ends at first and last node centres", () => {
  const { nodes, track } = layoutFlow(STEPS, "horizontal");
  const nums = track.match(/-?\d+(\.\d+)?/g).map(Number);
  const [first, last] = [nodes[0], nodes.at(-1)];
  assert.deepEqual(nums.slice(0, 2), [first.x + first.w / 2, first.y + first.h / 2]);
  assert.deepEqual(nums.slice(-2), [last.x + last.w / 2, last.y + last.h / 2]);
  assert.match(track, /^M /);
});

test("renderFlow escapes text", () => {
  const out = renderFlow(["<x>"], { orientation: "horizontal", label: "L" });
  assert.match(out, /&lt;x&gt;/);
  assert.ok(!out.includes("<x>"));
});

test("renderFlow has an accessible list of the steps", () => {
  const out = renderFlow(STEPS, { orientation: "horizontal", label: "L" });
  assert.match(out, /<ol class="sr-only" aria-label="L">/);
  assert.equal((out.match(/<li>/g) || []).length, 3);
  assert.match(out, /Kafka: broker/);
  assert.match(out, /<svg class="flow__svg"[^>]*aria-hidden="true"/);
});

test("renderFlow sets the orientation attribute", () => {
  assert.match(renderFlow(STEPS, { orientation: "vertical", label: "L" }), /data-orientation="vertical"/);
  assert.match(renderFlow(STEPS, { orientation: "horizontal", label: "L" }), /data-orientation="horizontal"/);
});

test("single-step flow renders no edges or dot", () => {
  const out = renderFlow(["Only"], { orientation: "horizontal", label: "L" });
  assert.ok(!out.includes("flow__edge"));
  assert.ok(!out.includes("flow__dot"));
});

test("arrow markers get unique ids per diagram", () => {
  const a = renderFlow(STEPS, { orientation: "horizontal", label: "L" }).match(/marker id="([^"]+)"/)[1];
  const b = renderFlow(STEPS, { orientation: "horizontal", label: "L" }).match(/marker id="([^"]+)"/)[1];
  assert.notEqual(a, b);
});
