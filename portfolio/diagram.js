// =============================================================
//  Flow diagrams: turns a `flow` array from data.js into an SVG
//  of boxes and arrows, plus a hidden list for screen readers.
//  All colour comes from `currentColor`, so diagrams follow the theme.
// =============================================================

const _esc = typeof esc === "function" ? esc : require("./util.js").esc;

const FLOW = { pad: 8, gapX: 48, gapY: 32, minW: 96, hName: 48, hNote: 64 };
let flowIdCounter = 0;

const toStep = (s) => (typeof s === "string" ? { name: s, note: "" } : { name: s.name, note: s.note || "" });

// Where every box and arrow goes. Pure geometry, no DOM.
function layoutFlow(steps, orientation) {
  const { pad, gapX, gapY, minW, hName, hNote } = FLOW;
  const sized = steps.map(toStep).map((s) => ({
    ...s,
    w: Math.max(minW, Math.round(Math.max(s.name.length * 8.6, s.note.length * 7.2) + 32)),
    h: s.note ? hNote : hName,
  }));
  const horizontal = orientation !== "vertical";
  const maxW = Math.max(...sized.map((n) => n.w));
  const maxH = Math.max(...sized.map((n) => n.h));

  let cursor = pad;
  const nodes = sized.map((n) => {
    const node = horizontal
      ? { ...n, x: cursor, y: pad + (maxH - n.h) / 2 }
      : { ...n, x: pad + (maxW - n.w) / 2, y: cursor };
    cursor += (horizontal ? n.w + gapX : n.h + gapY);
    return node;
  });

  const last = nodes[nodes.length - 1];
  const width = horizontal ? last.x + last.w + pad : maxW + pad * 2;
  const height = horizontal ? maxH + pad * 2 : last.y + last.h + pad;

  const edges = nodes.slice(0, -1).map((a, i) => {
    const b = nodes[i + 1];
    return horizontal
      ? { x1: a.x + a.w, y1: pad + maxH / 2, x2: b.x, y2: pad + maxH / 2 }
      : { x1: pad + maxW / 2, y1: a.y + a.h, x2: pad + maxW / 2, y2: b.y };
  });

  const track = nodes
    .map((n, i) => `${i ? "L" : "M"} ${n.x + n.w / 2} ${n.y + n.h / 2}`)
    .join(" ");

  return { width, height, nodes, edges, track };
}

// SVG markup for a flow, wrapped in a <figure> with a screen-reader list.
function renderFlow(steps, { orientation, label }) {
  const o = orientation === "vertical" ? "vertical" : "horizontal";
  const { width, height, nodes, edges, track } = layoutFlow(steps, o);
  const id = `flow-arrow-${++flowIdCounter}`;

  const edgeSvg = edges
    .map(
      (e, i) =>
        `<line class="flow__edge" style="--i:${i}" pathLength="1" x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" marker-end="url(#${id})"/>`
    )
    .join("");

  const nodeSvg = nodes
    .map((n, i) => {
      const cx = n.x + n.w / 2;
      const text = n.note
        ? `<text class="flow__name" x="${cx}" y="${n.y + 27}">${_esc(n.name)}</text>` +
          `<text class="flow__note" x="${cx}" y="${n.y + 47}">${_esc(n.note)}</text>`
        : `<text class="flow__name" x="${cx}" y="${n.y + n.h / 2 + 5}">${_esc(n.name)}</text>`;
      return `<g class="flow__node" style="--i:${i}"><rect pathLength="1" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10"/>${text}</g>`;
    })
    .join("");

  const marker = edges.length
    ? `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1 9 5 1 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>`
    : "";
  const dot = edges.length ? `<circle class="flow__dot" r="4" style="offset-path: path('${track}')"/>` : "";
  const list = nodes
    .map((n) => `<li>${_esc(n.name)}${n.note ? `: ${_esc(n.note)}` : ""}</li>`)
    .join("");

  return (
    `<figure class="flow" data-orientation="${o}" style="--steps:${nodes.length}">` +
    `<svg class="flow__svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true" focusable="false">` +
    `${marker}${edgeSvg}${dot}${nodeSvg}</svg>` +
    `<ol class="sr-only" aria-label="${_esc(label)}">${list}</ol>` +
    `</figure>`
  );
}

if (typeof module === "object" && module.exports) module.exports = { layoutFlow, renderFlow };
