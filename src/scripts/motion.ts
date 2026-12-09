// Core open / close recipes from the motion spec (stepped easing, doubled durations).
export type Pt = { x: number; y: number };

const T = {
  open: 360, // frame grow
  opaqueAt: 300, // frame fully opaque by
  close: 240, // frame collapse
  closeDelay: 80,
  contentIn: 160,
  contentInDelay: 280,
  contentOut: 120,
  reducedFade: 120,
  minScale: 0.04,
};
const EASE_OPEN = "steps(6, end)";
const EASE_CLOSE = "steps(4, end)";

export const prefersReducedMotion = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Click point, or the element's centre for keyboard activation (detail === 0). */
export function pointFrom(e: MouseEvent | null, el?: Element | null): Pt | null {
  if (e && e.detail > 0 && typeof e.clientX === "number") return { x: e.clientX, y: e.clientY };
  return el ? centerOf(el) : null;
}
export function centerOf(el: Element): Pt {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function setOrigin(frame: HTMLElement, pt: Pt | null) {
  const r = frame.getBoundingClientRect();
  frame.style.transformOrigin = pt ? `${pt.x - r.left}px ${pt.y - r.top}px` : "50% 50%";
}

export function stop(...els: (Element | null | undefined)[]) {
  for (const el of els) el?.getAnimations().forEach((a) => a.cancel());
}

export interface Run {
  anims: Animation[];
  finished: Promise<void>;
}

function run(anims: Animation[], last: Animation): Run {
  return {
    anims,
    finished: last.finished.then(
      () => undefined,
      () => undefined, // cancelled: resolve quietly
    ),
  };
}

/** Grow `frame` out of `pt`, then fade `content` in. Leaves no inline animation state behind. */
export function openWindow(frame: HTMLElement, content: HTMLElement | null, pt: Pt | null): Run {
  stop(frame, content);
  setOrigin(frame, pt);
  if (prefersReducedMotion()) {
    const a = frame.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T.reducedFade, fill: "backwards" });
    return run([a], a);
  }
  const f = frame.animate(
    [
      { transform: `scale(${T.minScale})`, opacity: 0 },
      { opacity: 1, offset: T.opaqueAt / T.open },
      { transform: "scale(1)", opacity: 1 },
    ],
    { duration: T.open, easing: EASE_OPEN, fill: "backwards" },
  );
  const anims = [f];
  let last = f;
  if (content) {
    const c = content.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: T.contentIn,
      delay: T.contentInDelay,
      fill: "backwards",
    });
    anims.push(c);
    last = c;
  }
  return run(anims, last);
}

/** Fade `content` out, then collapse `frame` into `pt`. Stays collapsed until the caller calls stop(). */
export function closeWindow(frame: HTMLElement, content: HTMLElement | null, pt: Pt | null): Run {
  stop(frame, content);
  setOrigin(frame, pt);
  if (prefersReducedMotion()) {
    const a = frame.animate([{ opacity: 1 }, { opacity: 0 }], { duration: T.reducedFade, fill: "forwards" });
    return run([a], a);
  }
  const anims: Animation[] = [];
  if (content) {
    anims.push(content.animate([{ opacity: 1 }, { opacity: 0 }], { duration: T.contentOut, fill: "forwards" }));
  }
  const f = frame.animate(
    [
      { transform: "scale(1)", opacity: 1 },
      { transform: `scale(${T.minScale})`, opacity: 0 },
    ],
    { duration: T.close, delay: T.closeDelay, easing: EASE_CLOSE, fill: "forwards" },
  );
  anims.push(f);
  return run(anims, f);
}

/** Plain fade, used for the shutdown screen and dialog backdrops. */
export function fade(el: Element, from: number, to: number, duration: number, pseudoElement?: string) {
  const opts: KeyframeAnimationOptions = { duration: prefersReducedMotion() ? Math.min(duration, T.reducedFade) : duration, fill: "both" };
  if (pseudoElement) opts.pseudoElement = pseudoElement;
  try {
    return el.animate([{ opacity: from }, { opacity: to }], opts);
  } catch {
    return null;
  }
}

/** FLIP morph between two layouts (maximize / restore). */
export function morph(el: HTMLElement, first: DOMRect) {
  if (prefersReducedMotion()) return;
  const last = el.getBoundingClientRect();
  if (!last.width || !last.height) return;
  const dx = first.left - last.left;
  const dy = first.top - last.top;
  const sx = first.width / last.width;
  const sy = first.height / last.height;
  el.animate(
    [
      { transformOrigin: "0 0", transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
      { transformOrigin: "0 0", transform: "none" },
    ],
    { duration: 400, easing: EASE_OPEN },
  );
}
