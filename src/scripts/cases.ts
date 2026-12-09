// Case studies open inside their card (<details>). The page works without
// this; it adds a shareable #id in the address bar, opening from a link like
// /#jumps, and a Close button at the end of a long case study.
const cards = [...document.querySelectorAll<HTMLDetailsElement>("details.card")];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const homeTitle = document.title;
const siteName = homeTitle.split(" · ")[0];

// The tab names the open case, so a bookmark or a shared /#id reads right.
function syncTitle() {
  const open = cards.find((c) => c.open);
  document.title = open?.dataset.title ? `${open.dataset.title} · ${siteName}` : homeTitle;
}

// The face, not the <details>: where the case opens under the row, the
// <details> itself has no box to scroll to.
function scrollToCard(card: HTMLElement) {
  (card.querySelector("summary") ?? card).scrollIntoView({ block: "start", behavior: reduce.matches ? "auto" : "smooth" });
}

function openFromHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  const card = cards.find((c) => c.id === id);
  if (!card) return;
  card.open = true;
  scrollToCard(card);
}

for (const card of cards) {
  card.addEventListener("toggle", () => {
    syncTitle();
    const here = location.hash.slice(1) === card.id;
    if (card.open && !here) history.replaceState(null, "", `#${card.id}`);
    else if (!card.open && here) history.replaceState(null, "", location.pathname);
  });

  const close = card.querySelector<HTMLButtonElement>("[data-close]");
  if (close) {
    close.hidden = false;
    close.addEventListener("click", () => {
      card.open = false;
      scrollToCard(card);
      card.querySelector("summary")?.focus({ preventScroll: true });
    });
  }
}

// Links to #id on this page (e.g. the hero's "See the work" or a link into a case).
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  const card = a && cards.find((c) => `#${c.id}` === a.getAttribute("href"));
  if (!card) return;
  e.preventDefault();
  card.open = true;
  history.replaceState(null, "", `#${card.id}`);
  scrollToCard(card);
});

addEventListener("hashchange", openFromHash);
openFromHash();
