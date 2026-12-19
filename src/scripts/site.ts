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

// The sticky view starts moving up when the bridge leaves the screen.
const header = document.getElementById("hdr");
if (header) {
  const view = document.getElementById("view");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const updateGlass = () => {
    const distance = view ? -view.getBoundingClientRect().top : scrollY;
    const progress = Math.max(0, Math.min(1, distance / header.offsetHeight));
    const opacity = calm.matches ? Number(distance > 10) : progress * progress * (3 - 2 * progress);
    header.style.setProperty("--nav-glass", String(opacity));
  };
  addEventListener("scroll", updateGlass, { passive: true });
  addEventListener("resize", updateGlass);
  calm.addEventListener("change", updateGlass);
  updateGlass();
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
