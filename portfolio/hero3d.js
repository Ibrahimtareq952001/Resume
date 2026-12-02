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
  // Where the SVG hero draws each label's dot and line, to restore on hand-back.
  const svgGeometry = links.map((a) => {
    const dot = a.querySelector(".blk-link__dot");
    return { cx: dot.getAttribute("cx"), cy: dot.getAttribute("cy"), points: a.querySelector(".callout__line").getAttribute("points") };
  });
  let torn = false;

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

  // ---- The view: t = 0 is the flat plan (looking straight down, grid square-on,
  //      blocks pressed flat), t = 1 is the isometric 3D view.
  const DEG = Math.PI / 180;
  const ISO_ELEV = Math.atan(1 / Math.SQRT2); // 35.26°, true isometric
  const FLAT_H = 0.02;
  let t = 1;
  const views = { flat: null, iso: null }; // { dist, ox, oy } framing per end state

  const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const lerp = (a, b, p) => a + (b - a) * p;

  function heightsAt(tt) {
    // Blocks rise back to front, slightly staggered.
    const n = blocks.length;
    blocks.forEach(({ mesh }, i) => {
      const d = (i / n) * 0.25;
      const p = Math.min(1, Math.max(0, (tt - d) / (1 - 0.25)));
      mesh.scale.y = lerp(FLAT_H, 1, ease(p));
    });
  }

  function direction(tt) {
    const e = ease(tt);
    const elev = lerp(89.4 * DEG, ISO_ELEV, e);
    const azim = lerp(0, 45 * DEG, e);
    return new THREE.Vector3(Math.cos(elev) * Math.sin(azim), Math.sin(elev), Math.cos(elev) * Math.cos(azim)).normalize();
  }
  const targetAt = (tt) => center.clone().setY(lerp(0, center.y, ease(tt)));

  function placeView(tt) {
    const [W, H] = size();
    const e = ease(tt);
    const f = views.flat, i = views.iso;
    camera.clearViewOffset();
    camera.position.copy(targetAt(tt)).addScaledVector(direction(tt), lerp(f.dist, i.dist, e));
    camera.lookAt(targetAt(tt));
    camera.setViewOffset(W, H, lerp(f.ox, i.ox, e), lerp(f.oy, i.oy, e), W, H);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  // Find the distance and offset that put the scene onto the SVG's block box at view tt.
  function frameAt(tt, scale) {
    const [W, H] = size();
    const goal = svgBlocksBox();
    heightsAt(tt);
    let dist = 40;
    for (let k = 0; k < 6; k++) {
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
      camera.position.copy(targetAt(tt)).addScaledVector(direction(tt), dist);
      camera.lookAt(targetAt(tt));
      camera.updateMatrixWorld();
      dist *= sceneBox().h / (goal.h * scale);
    }
    camera.position.copy(targetAt(tt)).addScaledVector(direction(tt), dist);
    camera.lookAt(targetAt(tt));
    camera.updateMatrixWorld();
    const now = sceneBox();
    return { dist, ox: now.cx - goal.cx, oy: now.cy - goal.cy };
  }

  function fit() {
    const [W, H] = size();
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    views.flat = frameAt(0, 1.05);
    views.iso = frameAt(1, 1);
    heightsAt(t);
    placeView(t);
  }

  // ---- Labels: move each link's dot and leader-line start onto its block.
  function projectTop(k) {
    const { b, mesh } = byLink(k);
    const [px, py] = toPx(b.x + b.w / 2, b.h * mesh.scale.y, b.y + b.d / 2);
    const hr = hero.getBoundingClientRect();
    return { x: hr.left + px, y: hr.top + py };
  }

  // Section names printed on the tiles in the flat plan.
  const tiles = document.createElement("div");
  tiles.className = "hero__tiles";
  tiles.setAttribute("aria-hidden", "true");
  tiles.innerHTML = links.map((a) => `<span class="hero__tile-title" data-k="${a.dataset.k}"></span>`).join("");
  tiles.querySelectorAll(".hero__tile-title").forEach((el) => (el.textContent = HERO.sections[+el.dataset.k].title));
  hero.append(tiles);

  function syncLabels() {
    const hr = hero.getBoundingClientRect();
    tiles.querySelectorAll(".hero__tile-title").forEach((el) => {
      const p = projectTop(+el.dataset.k);
      el.style.transform = `translate(${(p.x - hr.left).toFixed(1)}px, ${(p.y - hr.top).toFixed(1)}px) translate(-50%, -50%)`;
    });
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
    if (torn) return;
    const label = e.target.closest?.("a.blk-link");
    const k = label ? +label.dataset.k : e.target === canvas ? pick(e.clientX, e.clientY) : null;
    setHot(k);
    hero.classList.toggle("is-pointing", e.target === canvas && k !== null);
  });
  hero.addEventListener("pointerleave", () => {
    if (torn) return;
    setHot(null);
    hero.classList.remove("is-pointing");
  });
  for (const a of links) {
    a.addEventListener("focus", () => {
      if (torn) return;
      setHot(+a.dataset.k);
      tiles.querySelector(`[data-k="${a.dataset.k}"]`)?.classList.add("is-focus");
    });
    a.addEventListener("blur", () => {
      if (torn) return;
      setHot(null);
      tiles.querySelector(`[data-k="${a.dataset.k}"]`)?.classList.remove("is-focus");
    });
  }
  canvas.addEventListener("click", (e) => {
    const k = pick(e.clientX, e.clientY);
    if (k !== null) dive(k);
  });
  // Section links dive too; modified clicks (new tab, etc.) keep normal link behaviour.
  for (const a of links) {
    a.addEventListener("click", (e) => {
      if (torn || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      dive(+a.dataset.k);
    });
    a.addEventListener("keydown", (e) => {
      if (torn || e.key !== "Enter") return;
      e.preventDefault();
      dive(+a.dataset.k);
    });
  }

  const resizer = new ResizeObserver(() => {
    if (torn) return;
    fit();
    requestRender();
  });
  resizer.observe(hero);
  resizer.observe(hero.querySelector(".hero__top"));
  document.fonts?.ready.then(() => {
    if (torn) return;
    fit();
    requestRender();
  });

  // ---- Movements.
  let anim = null;
  function animateTo(t1, ms) {
    if (anim) cancelAnimationFrame(anim.raf);
    const t0 = t;
    const start = performance.now();
    return new Promise((resolve) => {
      const step = (now) => {
        const p = Math.min(1, (now - start) / ms);
        t = lerp(t0, t1, p);
        heightsAt(t);
        placeView(t);
        hero.classList.toggle("is-flat", t < 0.2);
        render();
        if (p < 1) anim = { raf: requestAnimationFrame(step) };
        else { anim = null; resolve(); }
      };
      anim = { raf: requestAnimationFrame(step) };
    });
  }

  const labelsOn = (on) => hero.classList.toggle("labels-on", on);
  const viewBox = hero.querySelector(".hero__view");
  const viewButtons = [...viewBox.querySelectorAll("[data-view]")];
  function setPressed(view) {
    viewButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
  }
  async function show(view) {
    setPressed(view);
    if (view === "2d") {
      hero.dataset.mode = "2d";
      labelsOn(false);
      await animateTo(0, 800);
    } else {
      hero.dataset.mode = "3d";
      await animateTo(1, 800);
      if (hero.dataset.mode === "3d") labelsOn(true);
    }
  }
  viewButtons.forEach((b) => b.addEventListener("click", () => show(b.dataset.view)));

  // ---- Dive: fly down into a block until its top fills the hero, flood the screen with
  //      its blue, then reveal the section (or open the page) out of that blue.
  const overlay = document.querySelector(".dive-overlay");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let diving = false;

  function tween(ms, fn, curve = (p) => p) {
    return new Promise((resolve) => {
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / ms);
        fn(curve(p), p);
        if (p < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  function resetView() {
    if (torn) return;
    if (anim) cancelAnimationFrame(anim.raf);
    anim = null;
    t = 1;
    heightsAt(1);
    placeView(1);
    hero.dataset.mode = "3d";
    setPressed("3d");
    hero.classList.remove("is-flat", "is-diving");
    render();
    labelsOn(true);
    diving = false;
  }

  async function dive(k) {
    if (torn || diving || !overlay) return;
    diving = true;
    if (anim) cancelAnimationFrame(anim.raf);
    anim = null;
    setHot(k);
    labelsOn(false);
    hero.classList.add("is-diving");

    const { b, mesh, top } = byLink(k);
    const color = `#${top.color.getHexString()}`;
    const [W, H] = size();
    const fromPos = camera.position.clone();
    const fromTarget = targetAt(t);
    const off = camera.view ? { x: camera.view.offsetX, y: camera.view.offsetY } : { x: 0, y: 0 };
    const toTarget = new THREE.Vector3(b.x + b.w / 2, b.h * mesh.scale.y, b.y + b.d / 2);
    const azim = lerp(0, 45 * DEG, ease(t));
    const elev = 88 * DEG;
    const down = new THREE.Vector3(Math.cos(elev) * Math.sin(azim), Math.sin(elev), Math.cos(elev) * Math.cos(azim));
    const fromDir = fromPos.clone().sub(fromTarget);
    const fromDist = fromDir.length();
    fromDir.normalize();
    const toDist = 1.6;
    const look = new THREE.Vector3();
    const dir = new THREE.Vector3();

    overlay.style.setProperty("--dive-color", color);
    let flooded = false;
    await tween(
      900,
      (e, p) => {
        camera.clearViewOffset();
        // Distance shrinks geometrically, so the block grows at a steady visual rate.
        look.lerpVectors(fromTarget, toTarget, e);
        dir.lerpVectors(fromDir, down, e).normalize();
        camera.position.copy(look).addScaledVector(dir, fromDist * Math.pow(toDist / fromDist, e));
        camera.lookAt(look);
        camera.setViewOffset(W, H, off.x * (1 - e), off.y * (1 - e), W, H);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
        renderer.render(scene, camera);
        if (!flooded && p > 0.82) {
          flooded = true;
          overlay.classList.add("is-on");
        }
      },
      ease
    );
    await wait(280);

    const href = links[k].getAttribute("href");
    if (!href.startsWith("#")) {
      try { sessionStorage.setItem("dive", color); } catch (e) {}
      location.href = href;
      return;
    }
    history.pushState(null, "", href);
    const section = document.querySelector(href);
    section?.scrollIntoView({ behavior: "instant", block: "start" });
    // Move keyboard focus to where the visitor landed, as a normal in-page link would.
    const landing = section?.querySelector(".section__title") || section;
    if (landing) {
      if (!landing.hasAttribute("tabindex")) landing.setAttribute("tabindex", "-1");
      landing.focus({ preventScroll: true });
    }
    resetView();
    overlay.classList.remove("is-on");
  }

  // Coming back through the browser's back/forward cache: no stuck blue, normal 3D view.
  window.addEventListener("pageshow", (e) => {
    if (!e.persisted || torn) return;
    overlay?.classList.remove("is-on");
    resetView();
  });

  // ---- Swap in. If we beat the 1.5 s deadline (the SVG blocks are still hidden),
  //      unfold from the flat plan. Otherwise the SVG entrance already played: crossfade
  //      straight into the finished 3D view. Off-screen: just swap.
  let settled = false;
  const fast = root.classList.contains("hero-3d-pending");
  const visible = hero.getBoundingClientRect().bottom > 0;
  viewBox.hidden = false;

  if (fast && visible) {
    t = 0;
    fit();
    hero.classList.add("is-flat");
    render();
    hero.dataset.mode = "2d";
    root.classList.remove("hero-3d-pending");
    setTimeout(async () => {
      hero.dataset.mode = "3d";
      await animateTo(1, 1600);
      labelsOn(true);
      settled = true;
    }, 350);
  } else {
    t = 1;
    fit();
    render();
    if (visible) {
      canvas.style.opacity = "0";
      hero.classList.add("is-crossfading");
      requestAnimationFrame(() => (canvas.style.opacity = "1"));
      setTimeout(() => {
        hero.dataset.mode = "3d";
        hero.classList.remove("is-crossfading");
        canvas.style.opacity = "";
        labelsOn(true);
        settled = true;
      }, 420);
    } else {
      hero.dataset.mode = "3d";
      labelsOn(true);
      settled = true;
    }
    root.classList.remove("hero-3d-pending");
  }

  // ---- Hand back to the SVG hero: lost graphics context, or the window/device no
  //      longer qualifies (too small, touch, reduced motion).
  function teardown() {
    if (torn) return;
    torn = true;
    if (anim) cancelAnimationFrame(anim.raf);
    if (raf) cancelAnimationFrame(raf);
    resizer.disconnect();
    renderer.dispose();
    canvas.remove();
    tiles.remove();
    viewBox.hidden = true;
    overlay?.classList.remove("is-on");
    links.forEach((a, i) => {
      a.classList.remove("is-hot");
      const dot = a.querySelector(".blk-link__dot");
      dot.setAttribute("cx", svgGeometry[i].cx);
      dot.setAttribute("cy", svgGeometry[i].cy);
      a.querySelector(".callout__line").setAttribute("points", svgGeometry[i].points);
    });
    hero.classList.remove("labels-on", "is-flat", "is-diving", "is-pointing", "is-crossfading");
    useSvg();
  }
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    teardown();
  });
  for (const q of ["(min-width: 960px) and (min-height: 720px)", "(hover: hover) and (pointer: fine)", "(prefers-reduced-motion: no-preference)"]) {
    const mq = matchMedia(q);
    mq.addEventListener("change", () => !mq.matches && teardown());
  }

  window.__hero3d = { pick, settled: () => settled, requestRender };
}
