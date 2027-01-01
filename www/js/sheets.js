// Full-screen sheets (history, day, settings, welcome). Each one opened adds a browser
// history step, so Android's back gesture closes the sheet instead of leaving the app.
import { reduceMotion } from "./state.js";

const stack = [];

/** True while a sheet fully hides the home screen. */
export const covered = () => !!document.querySelector(".sheet:not([hidden]):not(.leaving)");

/** Lets a closing sheet slide away before it's hidden. Reopening it cancels that. */
function leave(el) {
  el.classList.add("leaving");
  dispatchEvent(new Event("uncovered"));
  setTimeout(() => {
    if (!el.classList.contains("leaving")) return;
    el.classList.remove("leaving");
    el.hidden = true;
  }, reduceMotion ? 0 : 220);
}

export function openSheet(sel) {
  const el = document.querySelector(sel);
  if (!el.hidden && !el.classList.contains("leaving")) return;
  el.classList.remove("leaving");
  el.hidden = false;
  stack.push(el);
  history.pushState({ sheet: sel }, "");
  el.querySelector("h1, b, button")?.focus({ preventScroll: true });
}

export function closeTop() { if (stack.length) history.back(); }

addEventListener("popstate", () => {
  const el = stack.pop();
  if (el) leave(el);
  el?.dispatchEvent(new Event("closed"));
});

document.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeTop(); });
