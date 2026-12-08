/* Hero statue: still image with the occasional glitch tear. */
(() => {
  const SRC = "assets/statue.png";
  const stage = document.getElementById("crt-stage"), rot = document.getElementById("rot");
  const front = document.getElementById("face-front");
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const W = 360, H = 270, PAPER = "#ece6df", RED = "#e5322d";
  const img = new Image();
  const tint = (col) => { const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    x.fillStyle = col; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "destination-in"; x.drawImage(img, 0, 0); return c; };
  let red, ink, burst = 0, nextGlitch = 2800, lastScroll = scrollY, energy = 0, visible = true, last = 0, glitchOn = true;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function paint(cv, mirror, main, ghostA, ghostB, power) {
    const x = cv.getContext("2d"); x.clearRect(0, 0, W, H);
    x.imageSmoothingEnabled = false;
    x.save(); if (mirror) { x.translate(W, 0); x.scale(-1, 1); }
    // chromatic ghosts (they collapse to 0 when the glitch is off, leaving a plain paper statue)
    const sh = Math.round(power * 5);
    x.globalAlpha = .75; x.drawImage(ghostA, -sh, 0); x.drawImage(ghostB, sh, 0); x.globalAlpha = 1;
    x.drawImage(main, 0, 0);
    if (power <= 0) { x.restore(); return; }               // glitch off: leave the clean frame alone
    // glitch: horizontal slices torn sideways, some inverted
    const n = Math.floor(power * 9) + (Math.random() < .25 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const y = Math.floor(rnd(0, H)), h = Math.floor(rnd(2, 8 + power * 26)), dx = Math.round(rnd(-1, 1) * (6 + power * 40));
      x.clearRect(0, y, W, h);
      x.drawImage(i % 3 === 0 ? ghostA : main, 0, y, W, h, dx, y, W, h);
      if (i % 4 === 0) { x.globalCompositeOperation = "source-atop"; x.fillStyle = RED; x.fillRect(0, y, W, Math.max(1, h >> 1)); x.globalCompositeOperation = "source-over"; }
    }
    // dropped scanline blocks
    if (power > .3) for (let i = 0; i < power * 5; i++) { x.clearRect(Math.floor(rnd(0, W)), Math.floor(rnd(0, H)), Math.floor(rnd(8, 60)), 1); }
    x.restore();
  }

  function render(now) {
    requestAnimationFrame(render);
    if (!visible || document.hidden || !img.complete) return;
    const sy = scrollY, d = Math.abs(sy - lastScroll); lastScroll = sy;
    energy = Math.min(1, energy * .9 + d / 120);
    if (RM || !glitchOn) return;
    if (now - last < 66) return; last = now;                  // ~15fps, so the glitch stutters
    // one short tear every few seconds instead of constant noise
    if (burst <= 0 && now > nextGlitch) { burst = 2 + Math.floor(rnd(0, 2)); nextGlitch = now + 3400 + rnd(0, 3000); }
    const power = burst > 0 ? rnd(.4, .75) : Math.min(.55, .1 + energy * .35);
    if (burst > 0) burst--;
    paint(front, false, ink, red, red, power);
  }

  const B8 = [[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]];
  const sstep = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  function dissolve(c) {
    const x = c.getContext("2d"), id = x.getImageData(0, 0, W, H), d = id.data;
    for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
      const i = (yy * W + xx) * 4 + 3; if (!d[i]) continue;
      const p = sstep(.0, .55, xx / W) * (1 - sstep(.55, 1, yy / H)) * sstep(0, .08, yy / H);
      if (p <= (B8[yy & 7][xx & 7] + .5) / 64) d[i] = 0;
    }
    x.putImageData(id, 0, 0); return c;
  }
  // the toggle in the hero's top-right corner freezes the tears (a clean frame is repainted at once)
  const toggle = document.getElementById("glitch-toggle"), toggleLabel = document.getElementById("glitch-label");
  if (toggle) toggle.addEventListener("click", () => {
    glitchOn = !glitchOn;
    toggle.setAttribute("aria-pressed", glitchOn);
    if (toggleLabel) toggleLabel.textContent = glitchOn ? "Glitch : on" : "Glitch : off";
    if (!glitchOn) { burst = 0; last = 0; if (ink) paint(front, false, ink, red, red, 0); }
  });

  img.onload = () => {
    ink = dissolve(tint(PAPER)); red = dissolve(tint(RED));
    paint(front, false, ink, red, red, .1);
    requestAnimationFrame(render);
  };
  img.src = SRC;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(stage);
})();
