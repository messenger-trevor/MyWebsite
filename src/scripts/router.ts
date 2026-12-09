// Page changes: the old panel folds into the item that opened it, then the new
// panel grows from the item just clicked (motion spec, "Nav item").
import { closeWindow, openWindow, pointFrom, centerOf, stop, type Pt } from "./motion";
import { win, next, saveOrigin, loadOrigin, firstVisit } from "./state";
import { applyWindowState } from "./window";

const panel = () => document.querySelector<HTMLElement>("[data-panel]");
const panelContent = () => document.querySelector<HTMLElement>("[data-panel-content]");

function navItemCenter(path: string): Pt | null {
  const id = path === "/" ? "home" : path.split("/")[1];
  const el = document.querySelector(`[data-nav="${id}"]`);
  return el ? centerOf(el) : null;
}

function isInternal(a: HTMLAnchorElement) {
  return a.origin === location.origin && !a.hasAttribute("download") && a.target !== "_blank";
}

// Remember where each navigation was triggered from.
document.addEventListener(
  "click",
  (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const a = (e.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
    if (!a || !isInternal(a)) return;
    if (next.kind === "panel") next.origin = pointFrom(e, a);
  },
  true,
);

document.addEventListener("astro:before-preparation", (ev) => {
  const e = ev as Event & { navigationType: string; to: URL; from: URL; loader: () => Promise<void> };
  if (e.navigationType === "traverse" || !next.origin) {
    if (next.kind === "panel") next.origin = navItemCenter(e.to.pathname);
  }
  const p = panel();
  if (!p || win.closed || win.min || next.kind !== "panel") return;
  const own = loadOrigin(e.from.pathname) ?? navItemCenter(e.from.pathname);
  const load = e.loader;
  p.classList.add("is-animating");
  const closing = closeWindow(p, panelContent(), own).finished;
  e.loader = async () => {
    await Promise.all([load(), closing]);
  };
});

document.addEventListener("astro:after-swap", () => {
  applyWindowState();
  // Hide the incoming panel before first paint; page-load grows it in.
  const p = panel();
  if (p && next.kind === "panel" && !win.min && !win.closed) p.style.opacity = "0";
});

let booted = false;

function focusHeading() {
  const h = document.querySelector<HTMLElement>("#main h1");
  if (!h) return;
  h.setAttribute("tabindex", "-1");
  h.focus({ preventScroll: true });
}

document.addEventListener("astro:page-load", () => {
  applyWindowState();
  const p = panel();
  // Module state (not an <html> attribute: ClientRouter replaces those on every swap).
  const initial = !booted;
  booted = true;

  if (initial) {
    // First visit in this browser session: the whole window grows from the viewport centre.
    if (firstVisit() && !win.closed) {
      const frame = document.querySelector<HTMLElement>("[data-win]");
      if (frame) openWindow(frame, document.querySelector<HTMLElement>("[data-win-frame]"), {
        x: innerWidth / 2,
        y: innerHeight / 2,
      });
    }
    saveOrigin(location.pathname, navItemCenter(location.pathname));
    next.kind = "panel";
    next.origin = null;
    return;
  }

  if (next.kind === "window") {
    const frame = document.querySelector<HTMLElement>("[data-win-frame]");
    if (frame) openWindow(frame, document.querySelector<HTMLElement>("[data-win-content]"), next.origin);
  } else if (p && !win.min && !win.closed) {
    const origin = next.origin ?? navItemCenter(location.pathname);
    p.style.opacity = "";
    p.classList.add("is-animating");
    const run = openWindow(p, panelContent(), origin);
    saveOrigin(location.pathname, origin);
    run.finished.then(() => {
      stop(p, panelContent());
      p.classList.remove("is-animating");
    });
  }
  if (p) p.style.opacity = "";
  focusHeading();
  next.kind = "panel";
  next.origin = null;
});
