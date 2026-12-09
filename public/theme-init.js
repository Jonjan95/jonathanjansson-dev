// Sets fog (light) or night (dark) before the page paints, so there is no flash
// of the wrong theme. A plain file in public/, loaded by a blocking <script src>
// in <head>: the CSP allows scripts from this site only, never inline ones.
// src/scripts/theme.ts holds the same key and colours for the toggle.
(function () {
  var t = null;
  try { t = localStorage.getItem("jj-theme"); } catch (e) { /* storage blocked */ }
  if (t !== "light" && t !== "dark") t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = t;
  var m = document.getElementById("theme-color");
  if (m) m.setAttribute("content", t === "dark" ? "#0b131e" : "#d7e0ea");
})();
