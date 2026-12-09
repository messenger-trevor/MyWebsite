// Native <dialog>s wearing window chrome: grow from the click, collapse back into it.
import { navigate } from "astro:transitions/client";
import { closeWindow, openWindow, fade, pointFrom, centerOf, stop, type Pt } from "./motion";

const origins = new WeakMap<HTMLDialogElement, Pt | null>();
const closing = new WeakSet<HTMLDialogElement>();

function setStatus(text: string | null) {
  const s = document.querySelector<HTMLElement>("[data-status]");
  if (!s) return;
  s.textContent = text ?? s.dataset.statusDefault ?? "";
}

function parts(d: HTMLDialogElement) {
  return {
    frame: d.querySelector<HTMLElement>("[data-dlg-frame]"),
    content: d.querySelector<HTMLElement>("[data-dlg-content]"),
  };
}

export function openDialog(d: HTMLDialogElement, pt: Pt | null) {
  if (d.open) return;
  origins.set(d, pt);
  d.showModal();
  if (d.dataset.dialogStatus) setStatus(d.dataset.dialogStatus);
  const { frame, content } = parts(d);
  if (frame) openWindow(frame, content, pt).finished.then(() => stop(frame, content));
  fade(d, 0, 1, 360, "::backdrop")?.finished.then((a) => a.cancel()).catch(() => {});
}

export function closeDialog(d: HTMLDialogElement, instant = false): Promise<void> {
  if (!d.open || closing.has(d)) return Promise.resolve();
  const { frame, content } = parts(d);
  const done = () => {
    stop(frame, content);
    d.close();
    closing.delete(d);
    setStatus(null);
  };
  if (instant || !frame) {
    done();
    return Promise.resolve();
  }
  closing.add(d);
  fade(d, 1, 0, 240, "::backdrop");
  return closeWindow(frame, content, origins.get(d) ?? null).finished.then(() => {
    stop(d);
    done();
  });
}

export function openDialogs() {
  return [...document.querySelectorAll<HTMLDialogElement>("dialog[data-dialog][open]")];
}

// Save-file cards open their summary dialog (plain link without JS). Capture phase so
// this runs before ClientRouter's own click handler starts a navigation.
document.addEventListener(
  "click",
  (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const opener = (e.target as Element | null)?.closest<HTMLAnchorElement>("a[data-open-dialog]");
    if (!opener) return;
    const d = document.getElementById(opener.dataset.openDialog!) as HTMLDialogElement | null;
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    openDialog(d, pointFrom(e, opener));
  },
  true,
);

document.addEventListener("click", (e) => {
  if (e.defaultPrevented) return;
  const t = e.target as Element | null;
  if (!t) return;

  // Links inside a dialog (e.g. "Case study") close it instantly and navigate.
  const follow = t.closest("[data-dialog-follow]");
  if (follow) {
    const d = follow.closest("dialog");
    if (d) closeDialog(d as HTMLDialogElement, true);
    return;
  }

  const closer = t.closest("[data-dialog-close]");
  if (closer) {
    const d = closer.closest("dialog");
    if (d) closeDialog(d as HTMLDialogElement);
    return;
  }

  // Click on the backdrop.
  if (t instanceof HTMLDialogElement && t.matches("[data-dialog]")) {
    closeDialog(t);
    return;
  }

  // Status bar BACK: close the top dialog, otherwise go to Index.
  if (t.closest("[data-key-back]")) {
    const open = openDialogs();
    if (open.length) closeDialog(open[open.length - 1]);
    else if (location.pathname !== "/") navigate("/");
  }
});

// Escape: run the close animation instead of the instant native close.
document.addEventListener(
  "cancel",
  (e) => {
    const d = e.target as HTMLDialogElement;
    if (!d.matches?.("[data-dialog]")) return;
    e.preventDefault();
    closeDialog(d);
  },
  true,
);

// /work#slug opens that project's summary (used by the case study's "Summary" button).
document.addEventListener("astro:page-load", () => {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  const d = document.getElementById(`dlg-${id}`) as HTMLDialogElement | null;
  if (!d) return;
  const card = document.querySelector(`[data-open-dialog="dlg-${id}"]`);
  // Wait for the panel to finish growing in.
  setTimeout(() => openDialog(d, card ? centerOf(card) : null), 460);
});
