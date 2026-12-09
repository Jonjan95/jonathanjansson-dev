// Small enhancements shared by every page. The page works without them.

import { THEME_KEY, applyTheme, preferredTheme, type Theme } from "./theme";

applyTheme(preferredTheme());

const toggle = document.getElementById("theme-toggle");
if (toggle instanceof HTMLButtonElement) {
  toggle.addEventListener("click", () => {
    const next: Theme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* ignore */
    }
    applyTheme(next);
  });
}

// Header gets a background once the page scrolls.
const hdr = document.getElementById("hdr");
if (hdr) {
  const update = () => hdr.classList.toggle("stuck", scrollY > 10);
  addEventListener("scroll", update, { passive: true });
  update();
}

// Copy-email button. Hidden in the HTML, so it only shows when it can work.
const copy = document.getElementById("copy");
const addr = document.getElementById("addr");
if (copy instanceof HTMLButtonElement && addr && navigator.clipboard) {
  copy.hidden = false;
  let timer = 0;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(addr.textContent ?? "");
      copy.textContent = "Copied ✓";
    } catch {
      copy.textContent = "Select and copy";
    }
    clearTimeout(timer);
    timer = window.setTimeout(() => (copy.textContent = "Copy"), 1600);
  });
}
