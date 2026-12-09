// Title-bar controls: minimize, maximize, close / restart (build spec, section 4).
import { navigate } from "astro:transitions/client";
import { closeWindow, openWindow, fade, morph, pointFrom, stop, type Run } from "./motion";
import { win, next } from "./state";

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);

let phase: "idle" | "closing" | "opening" = "idle";
let current: Run | null = null;

/** Re-apply window state to the (possibly freshly swapped) DOM. */
export function applyWindowState() {
  const w = $("[data-win]");
  if (!w) return;
  w.classList.toggle("is-min", win.min);
  w.classList.toggle("is-max", win.max);
  w.classList.toggle("is-closed", win.closed);
  const shutdown = $("[data-win-shutdown]");
  if (shutdown) shutdown.hidden = !win.closed;
  const min = $("[data-win-min]");
  if (min) {
    min.setAttribute("aria-label", win.min ? "Restore window" : "Minimize window");
    min.setAttribute("aria-expanded", String(!win.min));
  }
  const max = $("[data-win-max]");
  if (max) {
    max.setAttribute("aria-pressed", String(win.max));
    max.setAttribute("aria-label", win.max ? "Restore window size" : "Maximize window");
  }
}

function frameParts() {
  return { frame: $("[data-win-frame]"), content: $("[data-win-content]") };
}

function minimize(e: MouseEvent, btn: Element) {
  if (win.closed) return;
  // Latest click wins: reverse whatever is running from where it is.
  if (phase !== "idle" && current) {
    phase = phase === "closing" ? "opening" : "closing";
    current.anims.forEach((a) => a.reverse());
    return;
  }
  const { frame, content } = frameParts();
  if (!frame) return;
  const pt = pointFrom(e, btn);
  if (!win.min) {
    phase = "closing";
    current = closeWindow(frame, content, pt);
  } else {
    win.min = false;
    applyWindowState();
    phase = "opening";
    current = openWindow(frame, content, pt);
  }
  current.finished.then(() => {
    if (phase === "closing") {
      win.min = true;
      applyWindowState();
    }
    stop(frame, content);
    phase = "idle";
    current = null;
  });
}

function maximize() {
  const w = $("[data-win]");
  if (!w) return;
  const first = w.getBoundingClientRect();
  win.max = !win.max;
  applyWindowState();
  morph(w, first);
}

function close(e: MouseEvent, btn: Element) {
  if (win.closed) return;
  const w = $("[data-win]");
  const { frame, content } = frameParts();
  if (!w || !frame) return;
  const pt = pointFrom(e, btn);
  const r = win.min ? null : closeWindow(frame, content, pt);
  (r ? r.finished : Promise.resolve()).then(() => {
    stop(frame, content);
    win.closed = true;
    win.min = false;
    applyWindowState();
    const s = $("[data-win-shutdown]");
    if (s) fade(s, 0, 1, 240)?.finished.then((a) => a.cancel());
    $<HTMLButtonElement>("[data-win-restart]")?.focus();
  });
}

function restart(e: MouseEvent, btn: Element) {
  const pt = pointFrom(e, btn);
  win.closed = false;
  win.min = false;
  if (location.pathname !== "/") {
    next.kind = "window";
    next.origin = pt;
    applyWindowState();
    navigate("/");
    return;
  }
  applyWindowState();
  const { frame, content } = frameParts();
  if (frame) openWindow(frame, content, pt);
  $<HTMLElement>("[data-panel]")?.focus({ preventScroll: true });
}

document.addEventListener("click", (e) => {
  const t = e.target as Element | null;
  const btn = t?.closest("[data-win-min],[data-win-max],[data-win-close],[data-win-restart]");
  if (!btn) return;
  if (btn.matches("[data-win-min]")) minimize(e, btn);
  else if (btn.matches("[data-win-max]")) maximize();
  else if (btn.matches("[data-win-close]")) close(e, btn);
  else restart(e, btn);
});
