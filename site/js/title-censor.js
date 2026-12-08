/* Censor the "Under the hood" title in step with scroll. */
// the statement's title gets censored in step with how far the page has scrolled
(() => {
  const head = document.querySelector(".summary h2");
  if (!head || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let raf = 0;
  function paint() {
    raf = 0;
    const r = head.getBoundingClientRect(), vh = innerHeight || 1;
    // starts only once the title is being scrolled past, finishes while it is still on screen
    const start = vh * .55, end = vh * .08;
    const p = Math.min(1, Math.max(0, (start - r.top) / (start - end)));
    head.style.setProperty("--redact", p.toFixed(3));
  }
  const queue = () => { if (!raf) raf = requestAnimationFrame(paint); };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  paint();
})();
