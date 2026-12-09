// Frogs marked `watch` look toward the pointer (build spec, section 7).
let pt: { x: number; y: number } | null = null;
let raf = 0;

function track() {
  raf = 0;
  if (!pt) return;
  document.querySelectorAll<SVGSVGElement>("svg[data-frog-watch]").forEach((svg) => {
    const eye = svg.querySelector("[data-frog-eye]");
    const pupil = svg.querySelector("[data-frog-pupil]");
    if (!eye || !pupil) return;
    const r = eye.getBoundingClientRect();
    if (!r.width) return;
    let dx = pt!.x - (r.left + r.width / 2);
    const dy = pt!.y - (r.top + r.height / 2);
    if (svg.hasAttribute("data-frog-flip")) dx = -dx; // sprite is mirrored on screen
    const x = dx >= 0 ? "12" : "11";
    const y = dy >= 0 ? "2" : "1";
    if (pupil.getAttribute("x") !== x) pupil.setAttribute("x", x);
    if (pupil.getAttribute("y") !== y) pupil.setAttribute("y", y);
  });
}

window.addEventListener(
  "pointermove",
  (e) => {
    pt = { x: e.clientX, y: e.clientY };
    if (!raf) raf = requestAnimationFrame(track);
  },
  { passive: true },
);
