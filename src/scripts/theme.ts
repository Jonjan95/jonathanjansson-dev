// Theme preference: fog (light) / night (dark), used by the toggle in site.ts.
// public/theme-init.js repeats the key and colours to set the theme before first paint.

export const THEME_KEY = "jj-theme";

export type Theme = "light" | "dark";

export function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark";
}

export function preferredTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (isTheme(stored)) return stored;
  } catch {
    /* private mode / blocked storage */
  }
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.getElementById("theme-color");
  if (meta) meta.setAttribute("content", theme === "dark" ? "#0b131e" : "#d7e0ea");
  const toggle = document.getElementById("theme-toggle");
  if (toggle instanceof HTMLButtonElement) {
    const label =
      theme === "dark"
        ? toggle.dataset.darkLabel
        : toggle.dataset.lightLabel;
    if (label) toggle.setAttribute("aria-label", label);
  }
}
