// Contact flow: validate → confirm → frog eats the circle + submit → sent (build spec, section 7).
import { openDialog, closeDialog } from "./dialogs";
import { pointFrom, prefersReducedMotion } from "./motion";
import { contact } from "./state";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function $(root: ParentNode, s: string) {
  return root.querySelector<HTMLElement>(s);
}

function applyEaten() {
  document.querySelectorAll("[data-eat]").forEach((el) => el.classList.toggle("is-eaten", contact.eaten));
}

function validate(form: HTMLFormElement): boolean {
  const rules: [string, (v: string) => boolean, string][] = [
    ["name", (v) => v.trim().length > 0, "Enter your name."],
    ["email", (v) => EMAIL.test(v.trim()), "Enter a valid email address."],
    ["message", (v) => v.trim().length > 0, "Enter a message."],
  ];
  let first: HTMLElement | null = null;
  for (const [name, ok, msg] of rules) {
    const input = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
    const err = $(form, `[data-error-for="${name}"]`);
    const valid = ok(input.value);
    input.setAttribute("aria-invalid", String(!valid));
    if (err) {
      err.textContent = valid ? "" : msg;
      err.hidden = valid;
    }
    if (!valid && !first) first = input;
  }
  first?.focus();
  return !first;
}

/** The tongue / gulp sequence. Resolves when the circle is gone. */
function eat(root: HTMLElement): Promise<void> {
  const wrap = $(root, "[data-eat]");
  const tongue = $(root, "[data-eat-tongue]");
  const circle = $(root, "[data-eat-circle]");
  const frog = $(root, "[data-eat-frog] svg");
  const finish = () => {
    contact.eaten = true;
    applyEaten();
  };
  if (contact.eaten || !wrap || !tongue || !circle || prefersReducedMotion()) {
    finish();
    return Promise.resolve();
  }
  const pause = 240, ext = 320, ret = 400, gulp = 400;
  const split = ext / (ext + ret);
  tongue.animate(
    [
      { width: "0px", easing: "steps(4, end)" },
      { width: "24px", offset: split, easing: "steps(4, end)" },
      { width: "0px" },
    ],
    { duration: ext + ret, delay: pause, fill: "both" },
  );
  circle.animate(
    [
      { transform: "translateX(0) scale(1)", opacity: 1 },
      { transform: "translateX(0) scale(1)", opacity: 1, offset: split, easing: "steps(4, end)" },
      { transform: "translateX(24px) scale(0.3)", opacity: 1, offset: 0.96 },
      { transform: "translateX(24px) scale(0.3)", opacity: 0 },
    ],
    { duration: ext + ret, delay: pause, fill: "both" },
  );
  const g = frog?.animate(
    [
      { transform: "scaleX(-1)", easing: "steps(1, end)" },
      { transform: "scaleX(-1) scale(1.15, 0.86)", offset: 0.5, easing: "steps(1, end)" },
      { transform: "scaleX(-1)" },
    ],
    { duration: gulp, delay: pause + ext + ret },
  );
  const total = pause + ext + ret + gulp + 480;
  return new Promise((resolve) => {
    setTimeout(() => {
      finish();
      tongue.getAnimations().forEach((a) => a.cancel());
      circle.getAnimations().forEach((a) => a.cancel());
      g?.cancel();
      resolve();
    }, total);
  });
}

async function submit(form: HTMLFormElement): Promise<boolean> {
  const endpoint = form.dataset.endpoint;
  if (!endpoint) {
    console.warn("[contact] No form endpoint configured (site.formEndpoint). Nothing was sent.");
    return true;
  }
  try {
    const res = await fetch(endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
    return res.ok;
  } catch {
    return false;
  }
}

function init() {
  applyEaten();
  const root = document.querySelector<HTMLElement>("[data-compose]");
  const form = root?.querySelector<HTMLFormElement>("[data-compose-form]");
  const confirm = document.getElementById("dlg-confirm-send") as HTMLDialogElement | null;
  if (!root || !form || !confirm || form.dataset.bound) return;
  form.dataset.bound = "1";
  const sent = $(root, "[data-compose-sent]")!;
  const failed = $(root, "[data-compose-failed]")!;
  const send = $(root, "[data-compose-send]")!;
  let busy = false;
  let lastClick: MouseEvent | null = null;

  send.addEventListener("click", (e) => (lastClick = e));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (busy) return;
    failed.hidden = true;
    if (!validate(form)) return;
    openDialog(confirm, pointFrom(lastClick, send));
    lastClick = null;
  });

  confirm.querySelector("[data-confirm-yes]")?.addEventListener("click", async () => {
    busy = true;
    await closeDialog(confirm);
    const [, ok] = await Promise.all([eat(root), submit(form)]);
    busy = false;
    if (!ok) {
      failed.hidden = false;
      send.focus();
      return;
    }
    form.hidden = true;
    sent.hidden = false;
    sent.focus();
  });

  root.querySelector("[data-compose-ok]")?.addEventListener("click", () => {
    form.reset();
    sent.hidden = true;
    form.hidden = false;
    (form.elements.namedItem("name") as HTMLInputElement | null)?.focus();
  });
}

document.addEventListener("astro:page-load", init);
