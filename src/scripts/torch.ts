// The torch: one mouse position lights every card, so nearby edges catch
// the light too, and moves the page glow. Touch and pen are left alone:
// on those the cards keep their CSS corner light.
// Uses element.style.setProperty, which the CSP allows (only style
// attributes written in the HTML are blocked).
const cards = [...document.querySelectorAll<HTMLElement>(".card")];
const glow = document.querySelector<HTMLElement>(".glow");

let raf = 0;
let mx = 0;
let my = 0;

addEventListener(
  "pointermove",
  (e) => {
    if (e.pointerType !== "mouse") return;
    mx = e.clientX;
    my = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      for (const c of cards) {
        const r = c.getBoundingClientRect();
        c.style.setProperty("--x", `${mx - r.left}px`);
        c.style.setProperty("--y", `${my - r.top}px`);
      }
      glow?.style.setProperty("--gx", `${mx}px`);
      glow?.style.setProperty("--gy", `${my}px`);
    });
  },
  { passive: true },
);
