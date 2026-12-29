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

  for (const close of card.querySelectorAll<HTMLButtonElement>("[data-close], .dismiss")) {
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

// Without scripts the media stays in reading order, with every slide visible.
for (const gallery of document.querySelectorAll<HTMLElement>(".gallery")) {
  const nav = gallery.querySelector<HTMLElement>(".gallery-nav");
  if (!nav) continue;
  const slides = [...gallery.querySelectorAll<HTMLElement>(".slides > *")];
  const [previous, next] = nav.querySelectorAll("button");
  const label = nav.querySelector("span")!;
  let index = 0;
  function show(position: number) {
    index = (position + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== index;
      // Autoplay clips manage their own pauses through the visibility observer.
      if (slide.hidden && reduce.matches) slide.querySelector("video")?.pause();
    });
    label.textContent = `${index + 1} of ${slides.length}`;
  }
  previous.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));
  show(0);
  nav.hidden = false;
}

// The picture itself is the button, so it opens larger by click, tap or keyboard.
for (const shot of document.querySelectorAll<HTMLElement>(".shot")) {
  if (!window.HTMLDialogElement) break;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "zoom";
  button.title = "Enlarge picture";
  button.setAttribute("aria-haspopup", "dialog");
  button.append(...shot.querySelectorAll("picture"));
  shot.prepend(button);
  button.addEventListener("click", () => {
    // Safari doesn't focus a clicked button, and focus returns here on close.
    button.focus({ preventScroll: true });
    const dialog = document.createElement("dialog");
    dialog.className = "shot-viewer";
    dialog.setAttribute("aria-label", "Enlarged screenshot");
    const close = document.createElement("button");
    close.className = "btn";
    close.textContent = "Close image ×";
    close.onclick = () => dialog.close();
    dialog.append(close);
    for (const picture of shot.querySelectorAll("picture")) {
      if (!picture.getClientRects().length) continue;
      const copy = picture.cloneNode(true) as HTMLPictureElement;
      copy.querySelectorAll("[sizes]").forEach((el) => el.setAttribute("sizes", "1400px"));
      dialog.append(copy);
    }
    dialog.addEventListener("close", () => dialog.remove());
    document.body.append(dialog);
    dialog.showModal();
  });
}
