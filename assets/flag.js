/* Waving flag for the hero. Canvas 2D, pure function of time (window.renderFlagAt(t)).
   Flag sits on the baked pole of the hero photo. Loop length LOOP seconds, seamless.
   Falls back to the still image: no JS, reduced motion, or any load error leaves the baked flag untouched. */
(() => {
  'use strict';
  const REGION = { x: 1990, y: 20, w: 390, h: 360 };     // patch of the flagless photo, in hero-image pixels (2400 x 1100)
  const FLAG = { x: 2013, y: 104, w: 320, h: 168.7 };    // flag at rest, hoist edge touches the pole
  const SLICES = 160, LOOP = 3, TAU = Math.PI * 2;
  const MAX_FPS = 30, MAX_DPR = 2;
  const MOBILE_CROP_X = 1250;                            // hero-capitol-dusk-mobile.jpg is x 1250..2400 of the hero image

  // vertical displacement (hero px) at u in 0..1 along the flag, time t in seconds. u = 0 is the hoist: no movement.
  function disp(u, t) {
    const amp = 16 * Math.pow(u, 1.25);
    const w1 = Math.sin(TAU * (1.25 * u - t / LOOP));
    const w2 = 0.35 * Math.sin(TAU * (2.3 * u - 2 * t / LOOP) + 1.1);
    return 5 * u + amp * (w1 + w2) / 1.1;               // 5u = static droop under gravity
  }

  function draw(ctx, t, s, patch, tex) {
    ctx.setTransform(s, 0, 0, s, -REGION.x * s, -REGION.y * s);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(REGION.x, REGION.y, REGION.w, REGION.h);
    ctx.drawImage(patch, REGION.x, REGION.y, REGION.w, REGION.h);
    const sw = tex.width / SLICES, dw = FLAG.w / SLICES;
    for (let i = 0; i < SLICES; i++) {
      const u0 = i / SLICES, u1 = (i + 1) / SLICES, um = (u0 + u1) / 2;
      const dy = disp(um, t);
      const slope = (disp(Math.min(1, um + 0.004), t) - disp(Math.max(0, um - 0.004), t)) / (0.008 * FLAG.w);
      const dx = FLAG.x + u0 * FLAG.w;
      ctx.drawImage(tex, i * sw, 0, sw, tex.height, dx, FLAG.y + dy, dw + 0.7, FLAG.h);
      const l = Math.max(-0.3, Math.min(0.3, slope * 0.8));   // fold shading: facing away darker, facing the light lighter
      if (Math.abs(l) > 0.015) {
        ctx.fillStyle = l > 0 ? 'rgba(0,0,0,' + l.toFixed(3) + ')' : 'rgba(255,235,220,' + (-l * 0.55).toFixed(3) + ')';
        ctx.fillRect(dx, FLAG.y + dy, dw + 0.7, FLAG.h);
      }
    }
  }
  window.__flagDraw = draw; window.__flagRegion = REGION;

  const hero = document.querySelector('.hero');
  const img = hero && hero.querySelector('.hero-picture img');
  if (!hero || !img || !window.HTMLCanvasElement) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) return;                              // still image only

  const base = document.currentScript ? document.currentScript.src.replace(/flag\.js.*$/, '') : 'assets/';
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  let canvas, ctx, patch, tex, running = false, visible = true, acc = 0, last = 0, lastDraw = 0, scale = 1, raf = 0;

  function layout() {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    if (!iw) return false;
    const cw = hero.clientWidth, ch = hero.clientHeight;
    const k = Math.max(cw / iw, ch / ih);
    const pos = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    const ox = (cw - iw * k) * (pos[0] || 0), oy = (ch - ih * k) * (isNaN(pos[1]) ? 0.5 : pos[1]);
    const crop = /mobile/.test(img.currentSrc) ? MOBILE_CROP_X : 0;
    const left = ox + (REGION.x - crop) * k, top = oy + REGION.y * k;
    canvas.style.left = left + 'px'; canvas.style.top = top + 'px';
    canvas.style.width = REGION.w * k + 'px'; canvas.style.height = REGION.h * k + 'px';
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    scale = k * dpr;
    const W = Math.round(REGION.w * scale), H = Math.round(REGION.h * scale);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    return true;
  }
  function frame() { draw(ctx, acc, scale, patch, tex); }
  window.renderFlagAt = t => { acc = t; if (canvas) frame(); };

  function tick(now) {
    raf = 0;
    if (!running) return;
    if (!last) last = now;
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    acc += dt;
    if (now - lastDraw >= 1000 / MAX_FPS - 2) { lastDraw = now; frame(); }
    raf = requestAnimationFrame(tick);
  }
  function update() {
    const want = visible && !document.hidden && !reduce.matches;
    if (want && !running) { running = true; last = 0; raf = requestAnimationFrame(tick); }
    else if (!want && running) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
    if (reduce.matches && canvas) canvas.style.display = 'none';
  }
  function start() {
    Promise.all([load(base + 'images/flag-bg-patch.jpg'), load(base + 'images/flag-us.png')]).then(([p, t]) => {
      patch = p; tex = t;
      canvas = document.createElement('canvas');
      canvas.className = 'flag-canvas'; canvas.setAttribute('aria-hidden', 'true');
      hero.insertBefore(canvas, hero.querySelector('.hero-picture').nextSibling);
      ctx = canvas.getContext('2d');
      if (!layout()) return;
      acc = 0; frame();                                    // frame at t = 0 equals the baked still
      canvas.style.visibility = 'visible';
      new ResizeObserver(() => { if (layout()) frame(); }).observe(hero);
      new IntersectionObserver(e => { visible = e[0].isIntersecting; update(); }).observe(hero);
      document.addEventListener('visibilitychange', update);
      reduce.addEventListener('change', update);
      update();
    }).catch(() => {});
  }
  const go = () => (window.requestIdleCallback || (f => setTimeout(f, 200)))(start);
  const ready = () => (img.complete && img.naturalWidth ? go() : img.addEventListener('load', go, { once: true }));
  if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready, { once: true });
})();
