// =============================================================
//  Project carousel. The track is a native horizontal scroll-snap
//  scroller (so swipe and trackpad just work); this file adds the
//  buttons, arrow keys, the counter and which slide is active.
// =============================================================

const clampIndex = (i, n) => Math.min(Math.max(i, 0), n - 1);
const formatCounter = (i, n) => `${String(i + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;

// Expects .carousel__track > .slide, [data-carousel-prev], [data-carousel-next],
// [data-carousel-counter] inside `root`. Fires "slidechange" ({ detail: { index } }).
function initCarousel(root) {
  const track = root.querySelector(".carousel__track");
  const slides = [...track.querySelectorAll(".slide")];
  const prev = root.querySelector("[data-carousel-prev]");
  const next = root.querySelector("[data-carousel-next]");
  const counter = root.querySelector("[data-carousel-counter]");
  const n = slides.length;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let current = -1;
  let target = 0; // slide a programmatic scroll is heading to…
  let targetUntil = 0; // …and until when to wait for it

  function setActive(i) {
    if (i === current) return;
    current = i;
    slides.forEach((s, k) => s.classList.toggle("is-active", k === i));
    counter.textContent = formatCounter(i, n);
    prev.disabled = i === 0;
    next.disabled = i === n - 1;
    root.dispatchEvent(new CustomEvent("slidechange", { detail: { index: i } }));
  }

  // Horizontal scroll position that puts slide i in the middle of the track.
  const leftFor = (i) => slides[i].offsetLeft - (track.clientWidth - slides[i].offsetWidth) / 2;

  function goTo(i, instant = false) {
    i = clampIndex(i, n);
    target = i;
    targetUntil = performance.now() + 900;
    setActive(i);
    track.scrollTo({ left: leftFor(i), behavior: instant || reducedMotion.matches ? "auto" : "smooth" });
  }

  // The slide whose centre is closest to the track's centre.
  function nearest() {
    const mid = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    slides.forEach((s, k) => {
      const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
      const bestD = Math.abs(slides[best].offsetLeft + slides[best].offsetWidth / 2 - mid);
      if (d < bestD) best = k;
    });
    return best;
  }

  // After the visitor swipes or scrolls, follow wherever the track settled.
  let settle;
  function check() {
    const i = nearest();
    const wait = targetUntil - performance.now();
    if (i !== target && wait > 0) {
      settle = setTimeout(check, wait + 20); // still on the way; look again when the window ends
      return;
    }
    setActive(i);
  }
  track.addEventListener(
    "scroll",
    () => {
      clearTimeout(settle);
      settle = setTimeout(check, 90);
    },
    { passive: true }
  );
  // A swipe, drag or wheel takes over from any button/key scroll in progress.
  for (const type of ["pointerdown", "touchstart", "wheel"]) {
    track.addEventListener(type, () => (targetUntil = 0), { passive: true });
  }

  prev.addEventListener("click", () => goTo(current - 1));
  next.addEventListener("click", () => goTo(current + 1));

  root.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if (e.target.closest("input, textarea, select")) return;
    e.preventDefault();
    // Keep focus inside the carousel when it was on a link in the slide that is about to move away.
    if (e.target.closest(".slide")) track.focus({ preventScroll: true });
    goTo(current + (e.key === "ArrowRight" ? 1 : -1));
  });

  slides.forEach((s, k) => {
    s.querySelector(".slide__frame").addEventListener("click", () => k !== current && goTo(k));
    s.addEventListener("focusin", () => k !== current && goTo(k));
  });

  // Keep the active slide centred when the layout changes size.
  new ResizeObserver(() => current >= 0 && track.scrollTo({ left: leftFor(current) })).observe(track);

  goTo(0, true);
  return { goTo, index: () => current };
}

if (typeof module === "object" && module.exports) module.exports = { clampIndex, formatCounter, initCarousel };
