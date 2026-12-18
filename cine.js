/* Ola de mercado del héroe: una marea técnica de puntos en canvas, en crema
   y ámbar, con perspectiva y una línea de precio encima. Es la firma visual
   de la portada. Solo dibuja puntos y un trazo; no toca el layout. */
(() => {
  'use strict';
  const canvas = document.querySelector('.hero__wave');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hero = canvas.closest('.hero') || canvas.parentElement;
  if (!ctx) return;

  const CREAM = '245,242,235';
  const AMBER = '244,146,28';
  let W = 0, H = 0, dpr = 1;
  let cols = 60, rows = 16;
  let visible = true;
  let raf = null;
  let t0 = performance.now();
  const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    dpr = Math.min(1.5, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mobile = W < 700;
    cols = mobile ? 34 : 66;
    rows = mobile ? 11 : 17;
  };

  const wave = (u, v, t) => {
    const a = Math.sin(u * 5.2 + t * 0.55 + v * 1.4);
    const b = Math.sin(u * 11.5 - t * 0.34 + v * 3.1) * 0.45;
    const c = Math.cos(u * 2.3 + v * 4.2 - t * 0.22) * 0.7;
    const ridge = Math.sin(u * 1.7 - t * 0.18) * 0.5;
    return (a + b + c + ridge) * 0.5;
  };

  const draw = (now) => {
    const t = (now - t0) / 1000;
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    ctx.clearRect(0, 0, W, H);

    const horizon = H * 0.34;
    const depth = H * 0.64;
    const wix = (pointer.x - 0.5) * 2;

    /* Marea de puntos con perspectiva: filas lejanas finas, cercanas amplias. */
    for (let r = 0; r < rows; r++) {
      const vr = r / (rows - 1);
      const persp = Math.pow(vr, 1.9);
      const yBase = horizon + persp * depth;
      const spread = 0.28 + persp * 0.95;
      const alphaRow = 0.05 + persp * 0.34;
      const size = 0.55 + persp * 1.35;
      for (let c = 0; c < cols; c++) {
        const uc = c / (cols - 1);
        const u = (uc - 0.5) * 2.9 + wix * 0.08 * persp;
        const h = wave(u, vr, t);
        const x = W * 0.5 + (uc - 0.5) * W * 1.32 * spread + wix * 26 * persp;
        const y = yBase - h * (12 + persp * 54) - persp * 12 + (pointer.y - 0.5) * 14 * persp;
        if (x < -12 || x > W + 12) continue;
        const crest = Math.max(0, h);
        const amber = crest > 0.52;
        const a = amber ? Math.min(0.9, alphaRow * 2.2) : alphaRow;
        ctx.fillStyle = amber
          ? `rgba(${AMBER},${a.toFixed(3)})`
          : `rgba(${CREAM},${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, size * (amber ? 1.25 : 1), 0, 6.2832);
        ctx.fill();
      }
    }

    /* Línea de precio sobre la cresta, con resplandor ámbar. */
    ctx.save();
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.shadowColor = `rgba(${AMBER},.55)`;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = W * 0.05 + u * W * 0.9;
      const base = H * 0.52 + Math.sin(u * 4.4 + t * 0.5) * H * 0.07 + Math.sin(u * 9.2 - t * 0.3) * H * 0.035;
      const y = base - Math.sin(u * Math.PI) * H * 0.04;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, `rgba(${AMBER},0)`);
    grad.addColorStop(0.22, `rgba(${AMBER},.85)`);
    grad.addColorStop(0.72, `rgba(${AMBER},.6)`);
    grad.addColorStop(1, `rgba(${AMBER},0)`);
    ctx.strokeStyle = grad;
    ctx.stroke();
    ctx.restore();

    /* Horizonte: una hairline cálida que ancla la composición. */
    const hg = ctx.createLinearGradient(0, 0, W, 0);
    hg.addColorStop(0, 'rgba(245,242,235,0)');
    hg.addColorStop(0.5, 'rgba(245,242,235,.16)');
    hg.addColorStop(1, 'rgba(245,242,235,0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, Math.round(horizon) + 0.5, W, 1);
  };

  const loop = (now) => {
    if (!visible || document.hidden) { raf = null; return; }
    draw(now);
    raf = requestAnimationFrame(loop);
  };
  const start = () => {
    if (reduce) { draw(performance.now()); return; }
    if (raf === null) { t0 = performance.now() - 1800; raf = requestAnimationFrame(loop); }
  };

  resize();
  if (reduce) {
    draw(performance.now());
    addEventListener('resize', () => { resize(); draw(performance.now()); });
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { visible = e.isIntersecting; if (visible) start(); });
  }, { threshold: 0.04 });
  io.observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  addEventListener('resize', () => { resize(); if (raf === null) draw(performance.now()); }, { passive: true });
  if (fine) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      pointer.tx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      pointer.ty = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    }, { passive: true });
  }
  start();
})();
