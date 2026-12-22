/* Marca de agua 3D: solo mueve tres variables CSS (--sp scroll, --px/--py
   puntero) con un requestAnimationFrame por cuadro. Sin librerías y sin
   bucles: si no hay scroll ni movimiento del puntero, no ejecuta nada.
   Con prefers-reduced-motion no engancha ningún evento y el logo queda quieto. */
(() => {
  'use strict';
  const el = document.querySelector('.marca3d');
  if (!el) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let sp = 0, px = 0, py = 0, raf = 0, on = false;

  const apply = () => {
    raf = 0;
    el.style.setProperty('--sp', sp.toFixed(3));
    if (fine.matches) {
      el.style.setProperty('--px', px.toFixed(3));
      el.style.setProperty('--py', py.toFixed(3));
    }
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(apply); };
  const onScroll = () => {
    sp = clamp((window.scrollY || document.documentElement.scrollTop || 0) / Math.max(1, innerHeight), 0, 1.3);
    queue();
  };
  const onMove = (e) => {
    px = clamp((e.clientX / Math.max(1, innerWidth) - 0.5) * 2, -1, 1);
    py = clamp((e.clientY / Math.max(1, innerHeight) - 0.5) * 2, -1, 1);
    queue();
  };
  const onLeave = () => { px = 0; py = 0; queue(); };

  const bind = () => {
    if (on) return;
    on = true;
    addEventListener('scroll', onScroll, { passive: true });
    resize();
    if (fine.matches) {
      addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    onScroll();
  };
  const unbind = () => {
    if (!on) return;
    on = false;
    removeEventListener('scroll', onScroll);
    removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    el.style.removeProperty('--sp');
    el.style.removeProperty('--px');
    el.style.removeProperty('--py');
  };
  const resize = () => { onScroll(); };
  const sync = () => { if (reduce.matches) unbind(); else bind(); };
  const listen = (mq, fn) => { if (mq.addEventListener) mq.addEventListener('change', fn); else if (mq.addListener) mq.addListener(fn); };
  listen(reduce, sync);
  listen(fine, sync);
  addEventListener('resize', () => { if (on) resize(); }, { passive: true });
  sync();
})();
