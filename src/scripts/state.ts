// Module-level state. Bundled scripts run once and survive <ClientRouter /> navigations,
// so everything here lasts until a full reload (build spec, section 7).
import type { Pt } from "./motion";

export const win = { min: false, max: false, closed: false };
export const contact = { eaten: false };

/** What the next page load should animate. */
export const next: { kind: "panel" | "window" | "none"; origin: Pt | null } = { kind: "panel", origin: null };

const KEY = "tm-origin:";
export function saveOrigin(path: string, pt: Pt | null) {
  if (!pt) return;
  try { sessionStorage.setItem(KEY + path, JSON.stringify(pt)); } catch { /* storage unavailable */ }
}
export function loadOrigin(path: string): Pt | null {
  try {
    const v = sessionStorage.getItem(KEY + path);
    return v ? (JSON.parse(v) as Pt) : null;
  } catch {
    return null;
  }
}
export function firstVisit(): boolean {
  try {
    if (sessionStorage.getItem("tm-seen")) return false;
    sessionStorage.setItem("tm-seen", "1");
    return true;
  } catch {
    return false;
  }
}
