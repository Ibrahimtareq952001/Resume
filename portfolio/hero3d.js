// =============================================================
//  The 3D hero: desktops with a mouse only (see the gate in
//  index.html). three.js is self-hosted in vendor/. Whatever goes
//  wrong, the SVG hero drawn by hero.js stays as the fallback.
//
//  The scene is built from SCENE_BLOCKS (hero.js) so it matches
//  the SVG drawing; the SVG's four section links stay on top as
//  the labels, and their dots/lines follow the 3D blocks.
// =============================================================

const root = document.documentElement;
const hero = document.getElementById("top");

// Give the page back to the SVG hero.
function useSvg() {
  root.classList.remove("hero-3d-pending");
  if (hero) hero.dataset.mode = "svg";
}

if (window.__hero3dEligible && hero) {
  import("./vendor/three.module.min.js")
    .then((THREE) => {
      try {
        start(THREE);
      } catch (e) {
        hero.querySelector(".hero__canvas")?.remove();
        useSvg();
      }
    })
    .catch(useSvg);
}

const COLORS = { top: "#224aa6", right: "#102f78", left: "#0a225c", hot: "#3f6fd6", bg: "#0b2462", edge: "#d4e6fb" };

function start(THREE) {
  const svg = hero.querySelector("svg.hero-scene");
  const links = [...svg.querySelectorAll("a.blk-link")].sort((a, b) => a.dataset.k - b.dataset.k);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const canvas = renderer.domElement;
  canvas.className = "hero__canvas";
  canvas.setAttribute("aria-hidden", "true");
  hero.prepend(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 500);

  // ---- Blocks: grid (x, y, z-up) → three.js (x, z, y). Geometry sits on y = 0 so
  //      scaling y raises a block from the ground.
  const bg = new THREE.Color(COLORS.bg);
  const blocks = SCENE_BLOCKS.map((b) => {
    const linked = b.link !== undefined;
    const shade = (hex) => (linked ? new THREE.Color(hex) : new THREE.Color(hex).lerp(bg, 0.3));
    const mat = (hex) =>
      new THREE.MeshBasicMaterial({ color: shade(hex), polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    // BoxGeometry face order: +x, -x, +y, -y, +z, -z
    const top = mat(COLORS.top);
    const mats = [mat(COLORS.right), mat(COLORS.right), top, top, mat(COLORS.left), mat(COLORS.left)];
    const geo = new THREE.BoxGeometry(b.w, b.h, b.d).translate(0, b.h / 2, 0);
    const mesh = new THREE.Mesh(geo, mats);
    mesh.position.set(b.x + b.w / 2, 0, b.y + b.d / 2);
    mesh.userData.k = linked ? b.link : null;

    const edgeMat = new THREE.LineBasicMaterial({ color: COLORS.edge, transparent: true, opacity: linked ? 0.75 : 0.3 });
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat));

    if (b.stripes) {
      const pts = [];
      for (let z = 0.35; z < b.h - 0.15; z += 0.35) {
        pts.push(-b.w / 2, z, b.d / 2, b.w / 2, z, b.d / 2); // front-left face (+z)
        pts.push(b.w / 2, z, b.d / 2, b.w / 2, z, -b.d / 2); // front-right face (+x)
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      mesh.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: COLORS.edge, transparent: true, opacity: 0.16 })));
    }
    scene.add(mesh);
    return { b, mesh, top, edgeMat, linked };
  });
  const meshes = blocks.map((x) => x.mesh);
  const byLink = (k) => blocks.find((x) => x.b.link === k);

  // ---- Camera: on the isometric diagonal, framed onto the box the SVG blocks occupy.
  const minX = Math.min(...SCENE_BLOCKS.map((b) => b.x));
  const maxX = Math.max(...SCENE_BLOCKS.map((b) => b.x + b.w));
  const minZ = Math.min(...SCENE_BLOCKS.map((b) => b.y));
  const maxZ = Math.max(...SCENE_BLOCKS.map((b) => b.y + b.d));
  const maxH = Math.max(...SCENE_BLOCKS.map((b) => b.h));
  const center = new THREE.Vector3((minX + maxX) / 2, maxH / 3, (minZ + maxZ) / 2);
  const isoDir = new THREE.Vector3(1, 1, 1).normalize();
  const v = new THREE.Vector3();

  const size = () => [hero.clientWidth, hero.clientHeight];

  // Pixel position (relative to the hero) of a 3D point.
  function toPx(x, y, z) {
    const [W, H] = size();
    v.set(x, y, z).project(camera);
    return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
  }

  function sceneBox() {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const { b, mesh } of blocks) {
      const h = b.h * mesh.scale.y;
      for (const [x, z] of [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.d], [b.x + b.w, b.y + b.d]]) {
        for (const y of [0, h]) {
          const [px, py] = toPx(x, y, z);
          x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
        }
      }
    }
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
  }

  // Where the SVG draws its blocks, in hero pixels: the 3D scene goes in the same place.
  function svgBlocksBox() {
    const pts = SCENE_BLOCKS.flatMap((b) => Object.values(blockFaces(b)).flat());
    const ctm = svg.getScreenCTM();
    const hr = hero.getBoundingClientRect();
    const px = pts.map(([x, y]) => new DOMPoint(x, y).matrixTransform(ctm));
    const xs = px.map((p) => p.x - hr.left);
    const ys = px.map((p) => p.y - hr.top);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
  }

  let distance = 40;
  function placeCamera(dir = isoDir, dist = distance, target = center) {
    camera.position.copy(target).addScaledVector(dir, dist);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }

  function fit() {
    const [W, H] = size();
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
    const goal = svgBlocksBox();
    for (let i = 0; i < 5; i++) {
      placeCamera(isoDir, distance);
      distance *= sceneBox().h / goal.h;
    }
    placeCamera(isoDir, distance);
    const now = sceneBox();
    camera.setViewOffset(W, H, now.cx - goal.cx, now.cy - goal.cy, W, H);
    camera.updateProjectionMatrix();
  }

  // ---- Labels: move each link's dot and leader-line start onto its block.
  function projectTop(k) {
    const { b, mesh } = byLink(k);
    const [px, py] = toPx(b.x + b.w / 2, b.h * mesh.scale.y, b.y + b.d / 2);
    const hr = hero.getBoundingClientRect();
    return { x: hr.left + px, y: hr.top + py };
  }

  function syncLabels() {
    const inv = svg.getScreenCTM().inverse();
    for (const a of links) {
      const p = projectTop(+a.dataset.k);
      const s = new DOMPoint(p.x, p.y).matrixTransform(inv);
      const dot = a.querySelector(".blk-link__dot");
      dot.setAttribute("cx", s.x.toFixed(1));
      dot.setAttribute("cy", s.y.toFixed(1));
      const line = a.querySelector(".callout__line");
      const rest = line.getAttribute("points").trim().split(/\s+/).slice(1);
      line.setAttribute("points", [`${s.x.toFixed(1)},${s.y.toFixed(1)}`, ...rest].join(" "));
    }
  }

  // ---- Picking: the front-most block under the pointer; decorative blocks give null.
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(clientX, clientY) {
    const hr = hero.getBoundingClientRect();
    const [W, H] = size();
    ndc.set(((clientX - hr.left) / W) * 2 - 1, -(((clientY - hr.top) / H) * 2 - 1));
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(meshes, false)[0];
    return hit ? hit.object.userData.k : null;
  }

  // ---- Rendering on demand: one frame per request, labels follow.
  let raf = 0;
  function render() {
    renderer.render(scene, camera);
    syncLabels();
  }
  function requestRender() {
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); });
  }

  // ---- Hover: the hot block's top lightens, its edges and callout line whiten.
  const hotColor = new THREE.Color(COLORS.hot);
  const topColor = new THREE.Color(COLORS.top);
  let hot = null;
  function setHot(k) {
    if (k === hot) return;
    hot = k;
    for (const x of blocks) {
      if (!x.linked) continue;
      const on = x.b.link === k;
      x.top.color.copy(on ? hotColor : topColor);
      x.edgeMat.opacity = on ? 1 : 0.75;
    }
    links.forEach((a) => a.classList.toggle("is-hot", +a.dataset.k === k));
    requestRender();
  }

  hero.addEventListener("pointermove", (e) => {
    const label = e.target.closest?.("a.blk-link");
    const k = label ? +label.dataset.k : e.target === canvas ? pick(e.clientX, e.clientY) : null;
    setHot(k);
    hero.classList.toggle("is-pointing", e.target === canvas && k !== null);
  });
  hero.addEventListener("pointerleave", () => {
    setHot(null);
    hero.classList.remove("is-pointing");
  });
  for (const a of links) {
    a.addEventListener("focus", () => setHot(+a.dataset.k));
    a.addEventListener("blur", () => setHot(null));
  }
  // SVG <a> has no .click(), so follow the link's href directly.
  function go(k) {
    const href = links[k].getAttribute("href");
    if (href.startsWith("#")) location.hash = href;
    else location.href = href;
  }
  canvas.addEventListener("click", (e) => {
    const k = pick(e.clientX, e.clientY);
    if (k !== null) go(k);
  });

  new ResizeObserver(() => {
    fit();
    requestRender();
  }).observe(hero);

  // ---- Swap in.
  fit();
  render();
  hero.dataset.mode = "3d";
  root.classList.remove("hero-3d-pending");
  const settled = true;

  window.__hero3d = { pick, settled: () => settled, requestRender };
}
