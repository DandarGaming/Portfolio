/* Ordered-dither ash cloud behind the statue. */
/* Ordered-dither ash cloud behind the statue, borrowed from the portfolio page (dither.js). */
(() => {
  const cv = document.getElementById("ash-bg");
  if (!cv) return;

  const ctx = cv.getContext("2d");
  const face = document.getElementById("face-front");
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const INK = [236, 230, 223];           // poster paper
  const BAYER = new Uint8Array([
    0, 32, 8, 40, 2, 34, 10, 42,
    48, 16, 56, 24, 50, 18, 58, 26,
    12, 44, 4, 36, 14, 46, 6, 38,
    60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41,
    51, 19, 59, 27, 49, 17, 57, 25,
    15, 47, 7, 39, 13, 45, 5, 37,
    63, 31, 55, 23, 61, 29, 53, 21
  ]);

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const smooth = (t) => t * t * (3 - 2 * t);

  function hash2(x, y, seed) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function vnoise(x, y, seed) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = smooth(x - xi), yf = smooth(y - yi);
    const a = hash2(xi, yi, seed), b = hash2(xi + 1, yi, seed);
    const c = hash2(xi, yi + 1, seed), d = hash2(xi + 1, yi + 1, seed);
    const top = a + (b - a) * xf;
    const bottom = c + (d - c) * xf;
    return top + (bottom - top) * yf;
  }

  function fbm(x, y, seed) {
    let total = 0, amp = 0.55, freq = 1;
    for (let i = 0; i < 4; i++) {
      total += amp * vnoise(x * freq, y * freq, seed + i * 37);
      freq *= 2.03;
      amp *= 0.5;
    }
    return total * 1.35 - 0.12;
  }

  // low, smoky ash clouds
  function cloud(u, v, t, seed) {
    const n = fbm(u * 1.5 + 4.2, v * 1.5 + 2.1 + t * 0.04, seed);
    const n2 = fbm(u * 4.4, v * 4.4 - t * 0.03, seed + 9);
    let f = (n - 0.34) * 1.2 + (n2 - 0.5) * 0.34;
    f *= 1 - 0.62 * Math.pow(Math.hypot(u * 0.92, v * 0.78), 1.5);
    f += 0.1 * Math.exp(-Math.pow(Math.hypot(u + 0.25, v + 0.15) / 0.4, 2));
    return f;
  }

  let cols = 0, rows = 0, image = null, time = 0, visible = true, raf = 0, last = 0;
  let opX = .78, opY = .30;

  function draw(t) {
    if (!image) return;
    const data = image.data;
    for (let y = 0; y < rows; y++) {
      const v = (y / rows) * 2 - 1;
      for (let x = 0; x < cols; x++) {
        const u = (x / cols) * 2 - 1;
        const i = (y * cols + x) * 4;
        let f = cloud(u, v, t, 5);
        f = clamp((f - 0.03) * 1.5, 0, 0.999);
        const threshold = (BAYER[((y & 7) << 3) | (x & 7)] + 0.5) / 64;
        if (f > threshold) {
          data[i] = INK[0]; data[i + 1] = INK[1]; data[i + 2] = INK[2]; data[i + 3] = 255;
        } else {
          data[i + 3] = 0;
        }
      }
    }
    ctx.putImageData(image, 0, 0);

    // punch the statue's silhouette out of the ash, so no grey dither shows behind her
    if (face && face.width && face.height) {
      const k = Math.max(cols / 360, rows / 270);
      const dw = 360 * k, dh = 270 * k;
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.filter = "blur(3px)";
      ctx.drawImage(face, (cols - dw) * opX, (rows - dh) * opY, dw, dh);
      ctx.restore();
    }
  }

  function resize() {
    const rect = cv.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    if (face) {
      const op = getComputedStyle(face).objectPosition.split(" ");
      if (op.length === 2 && !isNaN(parseFloat(op[0]))) { opX = parseFloat(op[0]) / 100; opY = parseFloat(op[1]) / 100; }
    }
    const c = clamp(Math.round(rect.width / 7), 40, 220);
    const r = clamp(Math.round((c * rect.height) / rect.width), 12, 260);
    if (c === cols && r === rows) return;
    cols = c; rows = r;
    cv.width = c; cv.height = r;
    image = ctx.createImageData(c, r);
    draw(time);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 1000 / 12) return;       // ~12fps, matching the poster's stutter
    last = now;
    time += 0.07;
    if (visible && !document.hidden) draw(time);
  }

  function start() { if (!raf && !RM) raf = requestAnimationFrame(frame); }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(cv);
  else addEventListener("resize", resize);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { rootMargin: "120px" }).observe(cv);
  }

  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else start(); });

  resize();
  draw(0);
  start();
})();
