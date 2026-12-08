/* Fade blocks in as they reach the viewport. */
// event log: fade each block in as it reaches the viewport
(function () {
  const els = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if (!els.length) return;
  if (!("IntersectionObserver" in window) || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  els.forEach((el, i) => { el.classList.add("rv"); el.style.setProperty("--rv", (i % 3) * 90 + "ms"); });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      io.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
  requestAnimationFrame(() => els.forEach((el) => io.observe(el)));
})();
