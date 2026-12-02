// =============================================================
//  The 3D hero: desktops with a mouse only (see the gate in
//  index.html). three.js is self-hosted in vendor/. Whatever goes
//  wrong, the SVG hero drawn by hero.js stays as the fallback.
// =============================================================

const root = document.documentElement;
const hero = document.getElementById("top");

// Give the page back to the SVG hero.
function useSvg() {
  root.classList.remove("hero-3d-pending");
  if (hero) hero.dataset.mode = "svg";
}

if (window.__hero3dEligible && hero) {
  import("./vendor/three.module.min.js").then(start).catch(useSvg);
}

function start(THREE) {
  useSvg(); // The scene arrives in the next step of the build.
}
