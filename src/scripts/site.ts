// Small enhancements shared by every page. The page works without them.

import { THEME_KEY, applyTheme, preferredTheme, type Theme } from "./theme";

const previewTheme = import.meta.env.DEV ? new URLSearchParams(location.search).get("previewTheme") : null;
applyTheme(previewTheme === "light" || previewTheme === "dark" ? previewTheme : preferredTheme());

document.querySelectorAll<HTMLButtonElement>("[data-theme-set]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const next = btn.dataset.themeSet as Theme;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* ignore */
    }
    applyTheme(next);
  });
});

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
