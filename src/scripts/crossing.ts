// The flight from the forest to the bridge: how far .crossing has scrolled
// (0..1) becomes opacity and transform on its layers. Every picture is placed
// with its horizon at the same height, and everything grows from that line, so
// it reads as one move forward. With reduced motion nothing here runs and the
// CSS shows the two ends as still pictures.
const $ = (id: string) => document.getElementById(id)!;
const crossing = document.getElementById("crossing");

if (crossing) {
  const view = $("view"), mist = $("mist"), sea = $("sea"), glow = $("glow"), haze = $("haze"), cue = document.getElementById("cue");
  const sky1 = $("sky1"), land1 = $("land1"), cloud1 = $("cloud1"), sky2 = $("sky2"), land2 = $("land2"), cloud2 = $("cloud2");
  // The words: when each scene shows comes from data/opening.ts.
  const scenes = [...crossing.querySelectorAll<HTMLElement>(".scene")].map((el) => ({ el, from: Number(el.dataset.from) / 100, to: Number(el.dataset.to) / 100 }));
  const moved = [mist, sea, glow, haze, sky1, land1, cloud1, sky2, land2, cloud2, ...(cue ? [cue] : [])];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const part = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
  /** 0 before a, 1 after b, eased between. */
  const step = (p: number, a: number, b: number) => { const t = part(p, a, b); return t * t * (3 - 2 * t); };
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;

  let height = 1, low = 28, queued = false, done = false;

  function fade(el: HTMLElement, opacity: number) {
    el.style.opacity = opacity.toFixed(3);
    el.style.visibility = opacity < 0.01 ? "hidden" : "visible";
  }
  /** y in hundredths of the screen height, before scaling. */
  function move(el: HTMLElement, y: number, scale: number, x = 0) {
    el.style.transform = `translate(${x.toFixed(2)}%,${((y / 100) * height).toFixed(1)}px) scale(${scale.toFixed(4)})`;
  }

  function draw() {
    queued = false;
    if (calm.matches) return;
    const r = crossing!.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - height)));
    if (p === 1 && done) return; // below the crossing: nothing to move
    done = p === 1;
    // You come down to the sea: the horizon sinks from the photos' 47 % of the
    // screen to where the bridge picture has it (--low), in every layer at once.
    const sink = low * step(p, 0.34, 0.76);

    // Over the forest: the trees pass under you and drop away.
    move(sky1, sink, 1 + 0.35 * part(p, 0, 0.5));
    fade(sky1, 1 - step(p, 0.12, 0.36));
    const over1 = part(p, 0, 0.5) ** 1.5;
    move(land1, sink + 62 * over1, 1 + 1.5 * over1);
    fade(land1, 1 - step(p, 0.24, 0.42));

    // Over the lakes.
    move(sky2, sink, 1 + 0.5 * step(p, 0.2, 0.76));
    fade(sky2, 1 - step(p, 0.5, 0.7));
    const over2 = part(p, 0.34, 0.84) ** 1.4;
    move(land2, sink + 62 * over2, 1 + 0.12 * part(p, 0, 0.3) + 1.5 * over2);
    fade(land2, 1 - step(p, 0.62, 0.8));

    // Thin clouds you fly through.
    fade(cloud1, 0.85 * step(p, 0.05, 0.24) * (1 - step(p, 0.25, 0.42)));
    move(cloud1, mix(-4, 52, part(p, 0, 0.42)), 1 + 0.9 * part(p, 0, 0.42), mix(4, -6, p));
    fade(cloud2, 0.8 * step(p, 0.37, 0.56) * (1 - step(p, 0.64, 0.86)));
    move(cloud2, mix(0, 50, part(p, 0.37, 0.86)), 1 + 0.9 * part(p, 0.37, 0.86), mix(-6, 6, p));

    // Open water, a light in the haze ahead, then the bridge.
    fade(haze, 1 - step(p, 0.56, 0.88));
    fade(glow, step(p, 0.4, 0.62) * (1 - step(p, 0.74, 0.96)));
    fade(sea, step(p, 0.5, 0.68)); // the photos have soft edges: no sea behind them yet
    fade(mist, 1 - step(p, 0.68, 0.92));
    move(haze, sink - 30, 1);
    move(glow, sink - 30, 1);
    move(sea, sink - low, mix(1.07, 1, step(p, 0.5, 1)));

    // One scene at a time, the later one if two overlap. The CSS fades them in
    // time, not with the scroll, so words never stop half faded and hard to read.
    const now = scenes.filter((s) => p >= s.from && (p < s.to || s.to >= 1)).pop();
    for (const s of scenes) s.el.classList.toggle("on", s === now);
    if (cue) fade(cue, 1 - step(p, 0.02, 0.08));
  }

  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(draw);
  };
  const start = () => {
    if (calm.matches) for (const el of moved) el.removeAttribute("style");
    height = view.offsetHeight;
    low = Number(getComputedStyle(crossing!).getPropertyValue("--low")) - 47;
    done = false;
    queue();
  };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", start);
  calm.addEventListener("change", start);
  new ResizeObserver(start).observe(view);
  start();
}
