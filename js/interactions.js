/* ISE type-on, CV download, eye censor strip. */
(() => {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ise = document.getElementById("ise");
  if (ise) {
    const ls = [...ise.querySelectorAll(".l")], ws = [...ise.querySelectorAll(".w")], G = "01#%&@$/<>ABEIOSX";
    let timers = [], running = false;
    const clear = () => { timers.forEach(clearInterval); timers = []; };
    function type(w) { let n = 0; const t = w.dataset.t; const iv = setInterval(() => { n++; w.textContent = t.slice(0, n); if (n >= t.length) { clearInterval(iv); w.classList.add("done"); } }, 40); timers.push(iv); }
    function run() {
      clear(); ise.classList.remove("on"); ls.forEach(l => l.textContent = ""); ws.forEach(w => { w.textContent = ""; w.classList.remove("done"); });
      void ise.offsetWidth; ise.classList.add("on");
      if (RM) { ls.forEach(l => l.textContent = l.dataset.c); ws.forEach(w => { w.textContent = w.dataset.t; w.classList.add("done"); }); return; }
      running = true;
      ls.forEach((l, i) => { let n = 0; const max = 9 + i * 7;
        const iv = setInterval(() => { n++; l.textContent = n >= max ? l.dataset.c : G[Math.random() * G.length | 0];
          if (n >= max) { clearInterval(iv); type(ws[i]); if (i === ls.length - 1) running = false; } }, 50); timers.push(iv); });
    }
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { run(); o.disconnect(); } }, { threshold: .6 }).observe(ise);
    ise.addEventListener("pointerenter", () => { if (!running) run(); });
  }

  const CV_URL = "assets/Daniel_Sukhanov_CV_2026-11-18.pdf";
  const note = (t) => document.querySelectorAll("[data-cv-note]").forEach(n => { n.textContent = t; setTimeout(() => { n.textContent = ""; }, 3500); });
  const CV_NAME = "Daniel_Sukhanov_CV_2026-11-18.pdf";
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-cv]"); if (!btn) return;
    try {
      const res = await fetch(CV_URL);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const u8 = new Uint8Array(await res.arrayBuffer());
      try {
        const dl = window.claude && await window.claude.use("downloads");
        if (dl) { await dl.save({ filename: CV_NAME, data: u8 }); note("CV ready."); return; }
      } catch (err) { if (err && err.code === "declined") return; }
      const url = URL.createObjectURL(new Blob([u8], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url; a.download = CV_NAME; a.rel = "noopener";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      note("CV ready.");
    } catch (err) { note("Couldn't save the file."); }
  });

  const stage = document.getElementById("crt-stage"), bar = document.getElementById("censor");
  const front = document.getElementById("face-front");
  if (stage && bar && front) {
    // eye band in the 360x270 statue bitmap: both eyes sit on her y≈63 line, the face spans x 265-303,
    // so the strip starts just under the brow and carries the "[Look away]" label below the eye line
    const IW = 360, IH = 270, EYE = { x: 258, y: 62, w: 50, h: 13 };
    let box = null, on = false;
    function layout() {
      const r = stage.getBoundingClientRect(), k = Math.max(r.width / IW, r.height / IH);
      // follow the canvas's actual object-position, so the strip stays on her eyes at every breakpoint
      const op = getComputedStyle(front).objectPosition.split(" ");
      const opX = op.length === 2 && !isNaN(parseFloat(op[0])) ? parseFloat(op[0]) / 100 : .78;
      const opY = op.length === 2 && !isNaN(parseFloat(op[1])) ? parseFloat(op[1]) / 100 : .30;
      const ox = (r.width - IW * k) * opX, oy = (r.height - IH * k) * opY;
      box = { l: r.left + ox + EYE.x * k, t: r.top + oy + EYE.y * k, w: EYE.w * k, h: EYE.h * k };
      // the label scales with the strip: as large as its width allows, never taller than half the bar
      const fs = Math.min(box.h * .5, box.w * .115);
      bar.style.cssText = "left:" + (box.l - r.left) + "px;top:" + (box.t - r.top) + "px;width:" + box.w + "px;height:" + box.h + "px;font-size:" + fs.toFixed(1) + "px";
    }
    function test(x, y) {
      if (!box) return; const p = 8;
      const hit = x >= box.l - p && x <= box.l + box.w + p && y >= box.t - p && y <= box.t + box.h + p && y < stage.getBoundingClientRect().bottom;
      if (hit !== on) { on = hit; bar.classList.toggle("on", hit); }
    }
    layout(); addEventListener("resize", layout); addEventListener("scroll", layout, { passive: true });
    addEventListener("pointermove", e => test(e.clientX, e.clientY), { passive: true });
    addEventListener("pointerdown", e => test(e.clientX, e.clientY), { passive: true });
    document.addEventListener("pointerleave", () => { on = false; bar.classList.remove("on"); });
  }
})();
