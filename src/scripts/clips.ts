// Clips (src/components/Clip.astro). Sets each [data-clip] video's poster
// once it is near the screen, so a closed case study downloads nothing.
// Then plays it while at least half of it is on screen and pauses it when it
// leaves. With reduced motion it never plays by itself: the poster stays and
// the native controls are there. Otherwise the controls are removed, so it
// looks like part of the page, not a video player.
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const clips = document.querySelectorAll<HTMLVideoElement>("video[data-clip]");

if ("IntersectionObserver" in window) {
  const near = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const v = target as HTMLVideoElement;
        if (!isIntersecting || !v.dataset.poster) continue;
        v.poster = v.dataset.poster;
        near.unobserve(v);
      }
    },
    { rootMargin: "300px" },
  );
  for (const v of clips) near.observe(v);
} else {
  for (const v of clips) if (v.dataset.poster) v.poster = v.dataset.poster;
}

if (!reduce.matches && "IntersectionObserver" in window) {
  const ours = new WeakSet<HTMLVideoElement>();
  const held = new WeakSet<HTMLVideoElement>();

  const io = new IntersectionObserver(
    (entries) => {
      for (const { target, intersectionRatio } of entries) {
        const v = target as HTMLVideoElement;
        const visible = intersectionRatio >= 0.5;
        if (visible && !held.has(v)) {
          v.play().catch((error) => {
            // Leaving the slide can interrupt play before the first frame.
            if (error.name === "NotAllowedError" && v.paused) v.controls = true;
          });
        } else if (!visible && !v.paused) {
          ours.add(v);
          v.pause();
        }
      }
    },
    { threshold: 0.5 },
  );

  for (const v of clips) {
    // It autoplays and loops like a picture that moves, so no player controls.
    v.controls = false;
    v.addEventListener("pause", () => {
      if (ours.has(v)) ours.delete(v);
      else held.add(v);
    });
    v.addEventListener("play", () => {
      held.delete(v);
      v.controls = false;
    });
    io.observe(v);
  }
}
