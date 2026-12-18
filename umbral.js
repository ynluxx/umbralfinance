(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const motion = { gsap: false, tab: null };

  /* ---------- velo de entrada: se quita solo; nunca tapa sin JS ---------- */
  const introEl = $('.intro');
  const rootEl = document.documentElement;
  if (introEl) {
    const quitarIntro = () => {
      rootEl.classList.remove('intro-on');
      introEl.setAttribute('aria-hidden', 'true');
    };
    if (reduce || !rootEl.classList.contains('intro-on')) {
      quitarIntro();
    } else {
      introEl.addEventListener('animationend', (e) => { if (e.target === introEl) quitarIntro(); });
      setTimeout(quitarIntro, 1600);
    }
  }

  /* ---------- trazo de carga al cambiar de sección: no bloquea ni se repite al hacer scroll ---------- */
  const traceEl = $('.trace');
  let traceTimer = null;
  const mostrarTrazo = () => {
    if (!traceEl || reduce) return;
    traceEl.classList.remove('is-on');
    void traceEl.offsetWidth;
    traceEl.classList.add('is-on');
    clearTimeout(traceTimer);
    traceTimer = setTimeout(() => traceEl.classList.remove('is-on'), 900);
  };
  document.addEventListener('click', (e) => {
    const link = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (link && link.getAttribute('href').length > 1) mostrarTrazo();
  });
  addEventListener('hashchange', mostrarTrazo);

  /* ---------- salto al contenido: el destino recibe el foco también en Safari ---------- */
  const mainEl = $('#principal');
  if (mainEl) mainEl.setAttribute('tabindex', '-1');

  /* ---------- portada: la tarjeta aparece tras el primer pintado ---------- */
  const heroEl = $('.hero');
  if (heroEl) requestAnimationFrame(() => requestAnimationFrame(() => heroEl.classList.add('is-ready')));

  /* ---------- menú móvil: botón con aria-expanded, cierra con Escape ---------- */
  const toggle = $('.nav__toggle');
  const menu = $('#menu-movil');
  if (toggle && menu) {
    const setMenu = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      menu.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); } });
    // Tocar fuera del menú lo cierra, como en cualquier panel móvil.
    document.addEventListener('click', (e) => {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      if (menu.contains(e.target) || toggle.contains(e.target)) return;
      setMenu(false);
    });
    const mq = matchMedia('(min-width: 901px)');
    const alEscritorio = (e) => { if (e.matches) setMenu(false); };
    if (mq.addEventListener) mq.addEventListener('change', alEscritorio);
    else if (mq.addListener) mq.addListener(alEscritorio);
  }

  /* ---------- copiar correo: confirma que la interfaz escuchó ---------- */
  const copyBtn = $('.copy');
  const copyStatus = $('.copy__status');
  if (copyBtn) {
    let copyTimer = null;
    copyBtn.addEventListener('click', async () => {
      const text = copyBtn.dataset.copy || '';
      let ok = false;
      try { if (navigator.clipboard) { await navigator.clipboard.writeText(text); ok = true; } } catch (_) { ok = false; }
      if (!ok) {
        const ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
        ta.remove();
      }
      const label = copyBtn.querySelector('.btn__text');
      if (copyStatus) copyStatus.textContent = ok ? 'Correo copiado al portapapeles.' : 'No se pudo copiar. Escríbelo a mano: ' + text;
      if (label) label.textContent = ok ? 'Copiado' : 'Copiar correo';
      copyBtn.classList.toggle('is-done', ok);
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        if (label) label.textContent = 'Copiar correo';
        copyBtn.classList.remove('is-done');
        if (copyStatus) copyStatus.textContent = '';
      }, 2600);
    });
  }

  /* ---------- reveals: una sola vez, escalonado apretado por grupo ---------- */
  const revealEls = $$('[data-reveal], .sec-title, .hero__title, .enter__title');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      const group = el.closest('[data-stagger]');
      if (group && !reduce) {
        const sibs = [...group.children].filter((c) => c.hasAttribute('data-reveal'));
        const i = Math.max(0, sibs.indexOf(el));
        el.style.transitionDelay = `${Math.min(i, 4) * 48}ms`;
      }
      el.classList.add('is-in');
      const kids = $$('.line', el);
      if (kids.length && !reduce) kids.forEach((k, i) => {
        k.querySelector('span').style.transitionDelay = `${Math.min(i, 4) * 55}ms`;
      });
      io.unobserve(el);
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  revealEls.forEach((el) => io.observe(el));

  /* ---------- 03: acordeón técnico ---------- */
  $$('[data-tech]').forEach((box) => {
    const btn = $('.tech__toggle', box);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const open = box.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      if (typeof medirScroll === 'function') medirScroll();
    });
  });

  /* ---------- 04: lectura / abstención con pill deslizante ---------- */
  $$('[data-tabs]').forEach((tabs) => {
    const btns = $$('.prod-switch__btn', tabs);
    const root = tabs.closest('.product__side') || tabs.parentElement;
    const states = $$('.prod-state', root);
    const setTab = (i, focus) => {
      tabs.dataset.active = String(i);
      btns.forEach((b, j) => {
        const on = j === i;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
      states.forEach((s, j) => {
        const on = j === i;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', String(!on));
        if ('inert' in s) s.inert = !on;
      });
      if (motion.tab) motion.tab(i);
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => setTab(i));
      b.addEventListener('keydown', (e) => {
        if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault();
        let n = i;
        if (e.key === 'ArrowRight') n = (i + 1) % btns.length;
        if (e.key === 'ArrowLeft') n = (i - 1 + btns.length) % btns.length;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = btns.length - 1;
        setTab(n, true);
      });
    });
    setTab(0);
  });

  /* ---------- counters: 580 ms con salida exponencial, formato estable ---------- */
  const fmt = (v, dec, plain) => {
    const s = v.toFixed(dec);
    const partes = s.split('.');
    const entero = plain ? partes[0] : partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return dec ? `${entero},${partes[1]}` : entero;
  };
  const expoOut = (x) => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
  let printing = false;
  const finalList = (el) => (el.dataset.countList || '').split(',').map((n) => fmt(parseFloat(n), 0, true)).join(' / ');
  const countList = (el) => {
    const nums = (el.dataset.countList || '').split(',').map(parseFloat);
    if (reduce || printing || (el.closest && el.closest('.hero'))) { el.textContent = finalList(el); return; }
    const dur = 580, t0 = performance.now();
    const tick = (t) => {
      if (printing) { el.textContent = finalList(el); return; }
      const raw = Math.min(1, (t - t0) / dur);
      const k = expoOut(raw);
      el.textContent = nums.map((n) => fmt(n * k, 0, true)).join(' / ');
      if (raw < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const countUp = (el) => {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const plain = 'plain' in el.dataset;
    if (reduce || printing || (el.closest && el.closest('.hero'))) { el.textContent = fmt(target, dec, plain) + suffix; return; }
    const dur = 580, t0 = performance.now();
    const tick = (t) => {
      if (printing) { el.textContent = fmt(target, dec, plain) + suffix; return; }
      const raw = Math.min(1, (t - t0) / dur);
      const k = expoOut(raw);
      el.textContent = fmt(raw >= 1 ? target : target * k, dec, plain) + suffix;
      if (raw < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  // Al imprimir, las cifras salen siempre en su valor final, nunca a medio contar.
  addEventListener('beforeprint', () => {
    printing = true;
    $$('[data-count]').forEach((el) => {
      el.textContent = fmt(parseFloat(el.dataset.count), parseInt(el.dataset.decimals || '0', 10), 'plain' in el.dataset) + (el.dataset.suffix || '');
    });
    $$('[data-count-list]').forEach((el) => { el.textContent = finalList(el); });
  });
  addEventListener('afterprint', () => { printing = false; });
  const cio = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      if (e.target.hasAttribute('data-count-list')) countList(e.target);
      else countUp(e.target);
      cio.unobserve(e.target);
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach((el) => cio.observe(el));
  $$('[data-count-list]').forEach((el) => cio.observe(el));

  /* ---------- telemetry + nav + chapters ---------- */
  const fill = $('.telemetry__fill');
  const nav = $('.nav');
  const chapters = $$('.chapters li');
  const chapterInd = $('.chapters__ind');
  const sections = chapters.map((li) => document.getElementById(li.dataset.chapter)).filter(Boolean);
  const navLinks = $$('.nav__links a[href^="#"]');
  let raf = null;
  let secTops = [], chapCenters = [], scrollMax = 1;
  const medirScroll = () => {
    secTops = sections.map((s) => s.offsetTop);
    chapCenters = chapters.map((li) => li.offsetTop + li.offsetHeight / 2);
    scrollMax = Math.max(1, document.documentElement.scrollHeight - document.documentElement.clientHeight);
  };
  const actualizarCabecera = () => {
    const h = document.documentElement;
    const p = h.scrollTop / scrollMax;
    if (fill) fill.style.transform = `scaleX(${p})`;
    if (nav) nav.classList.toggle('is-stuck', h.scrollTop > 40);
  };
  const actualizarCapitulos = () => {
    if (!sections.length) return;
    const h = document.documentElement;
    const mid = h.scrollTop + innerHeight * 0.45;
    let idx = -1;
    sections.forEach((s, i) => { if (secTops[i] <= mid) idx = i; });
    chapters.forEach((li, i) => li.classList.toggle('is-on', i === idx));
    const activo = idx >= 0 && sections[idx] ? '#' + sections[idx].id : '';
    navLinks.forEach((a) => {
      if (a.classList.contains('nav__cta')) return;
      if (a.getAttribute('href') === activo) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    /* Indicador continuo: sigue la posición real entre secciones con translate + scaleY. */
    if (chapterInd && chapters.length) {
      let f = 0;
      if (idx >= 0) {
        if (idx >= sections.length - 1) f = sections.length - 1;
        else {
          const a = secTops[idx];
          const b = secTops[idx + 1];
          f = idx + Math.min(1, Math.max(0, (mid - a) / Math.max(1, b - a)));
        }
      }
      f = Math.max(0, Math.min(chapters.length - 1, f));
      const lo = Math.floor(f), hi = Math.min(chapters.length - 1, lo + 1);
      const y = chapCenters[lo] + (chapCenters[hi] - chapCenters[lo]) * (f - lo) - 7;
      const cerca = 1 - Math.min(1, Math.abs(f - Math.round(f)) * 2);
      const esc = 0.82 + 0.18 * cerca;
      if (motion.gsap && window.gsap) window.gsap.set(chapterInd, { y: Math.round(y * 100) / 100, scaleY: Math.round(esc * 1000) / 1000 });
      else chapterInd.style.transform = `translate3d(0,${y.toFixed(2)}px,0) scaleY(${esc.toFixed(3)})`;
    }
  };
  const onScroll = () => {
    if (motion.gsap) return;
    actualizarCabecera();
    actualizarCapitulos();
  };
  const refrescar = () => {
    medirScroll(); onScroll();
    if (motion.gsap && window.ScrollTrigger) window.ScrollTrigger.refresh();
  };
  addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => { onScroll(); raf = null; });
  }, { passive: true });
  addEventListener('resize', refrescar, { passive: true });
  addEventListener('load', refrescar);
  medirScroll();
  onScroll();
  setTimeout(refrescar, 600);

  /* ---------- light section -> dark chapter labels ---------- */
  const lightSec = $('.measure');
  if (lightSec) {
    const lio = new IntersectionObserver((es) => {
      es.forEach((e) => document.body.classList.toggle('on-light', e.isIntersecting));
    }, { rootMargin: '-45% 0px -45% 0px' });
    lio.observe(lightSec);
  }

  /* ---------- Capa 2: Lenis + GSAP ScrollTrigger, solo en esta landing ---------- */
  const gsapLib = window.gsap;
  const stLib = window.ScrollTrigger;
  const lenisCtor = window.Lenis && (window.Lenis.default || window.Lenis);
  if (!reduce && gsapLib && stLib && lenisCtor) {
    try {
      gsapLib.registerPlugin(stLib);
      rootEl.classList.add('has-gsap');
      const lenis = new lenisCtor({ autoRaf: false, duration: 1.05, smoothWheel: true, syncTouch: false });
      lenis.on('scroll', stLib.update);
      gsapLib.ticker.add((time) => lenis.raf(time * 1000));
      gsapLib.ticker.lagSmoothing(0);
      motion.gsap = true;

      /* Indicador lateral 01–05, barra superior y capítulos atados al scroll */
      stLib.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: () => { actualizarCabecera(); actualizarCapitulos(); },
        onRefresh: () => { medirScroll(); actualizarCabecera(); actualizarCapitulos(); }
      });
      medirScroll();
      actualizarCabecera();
      actualizarCapitulos();

      /* Barra del intervalo de Wilson: crece con scaleX atada al scroll */
      const gauge = $('.gauge');
      if (gauge) {
        const band = $('.gauge__band', gauge);
        const eq = $('.gauge__eq', gauge);
        const pt = $('.gauge__pt', gauge);
        if (band) {
          gsapLib.set(band, { scaleX: 0, transformOrigin: 'left center' });
          gsapLib.to(band, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: gauge, start: 'top 88%', end: 'top 48%', scrub: 0.4 } });
        }
        if (eq) gsapLib.fromTo(eq, { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: gauge, start: 'top 78%', end: 'top 56%', scrub: 0.4 } });
        if (pt) gsapLib.fromTo(pt, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, ease: 'power2.out', scrollTrigger: { trigger: gauge, start: 'top 74%', end: 'top 54%', scrub: 0.4 } });
      }

      /* 04 · Producto: pill y paneles los mueve GSAP al cambiar de pestaña */
      const tabsHost = $('[data-tabs]');
      const pill = tabsHost ? $('.prod-switch__pill', tabsHost) : null;
      const states = $$('.prod-state');
      if (pill) gsapLib.set(pill, { xPercent: 0 });
      motion.tab = (i) => {
        if (pill) gsapLib.to(pill, { xPercent: i * 100, duration: 0.34, ease: 'power3.out', overwrite: 'auto' });
        states.forEach((s, j) => {
          if (j === i) gsapLib.fromTo(s, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.26, ease: 'power3.out', overwrite: 'auto' });
          else gsapLib.to(s, { opacity: 0, y: 8, duration: 0.16, ease: 'power2.in', overwrite: 'auto' });
        });
      };

      /* Anclas con el desplazamiento suave de Lenis y el margen de la barra fija */
      document.addEventListener('click', (e) => {
        const link = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
        if (!link) return;
        const href = link.getAttribute('href');
        if (!href || href.length < 2) return;
        const dest = document.getElementById(href.slice(1));
        if (!dest) return;
        e.preventDefault();
        const margen = parseFloat(getComputedStyle(dest).scrollMarginTop) || 0;
        lenis.scrollTo(dest, { offset: -margen, duration: 1.05, easing: (t) => 1 - Math.pow(1 - t, 4) });
        if (href === '#principal' && mainEl) mainEl.focus({ preventScroll: true });
        if (history.pushState) history.pushState(null, '', href);
        else location.hash = href;
      });
    } catch (_) {
      motion.gsap = false;
      motion.tab = null;
      rootEl.classList.remove('has-gsap');
    }
  }

  /* ---------- Capa 1: halo radial que sigue al puntero en superficies .spot ---------- */
  if (fine && !reduce) {
    $$('.spot, [data-spot]').forEach((el) => {
      let id = 0, mx = 0, my = 0;
      const pinta = () => {
        el.style.setProperty('--mx', mx.toFixed(1) + 'px');
        el.style.setProperty('--my', my.toFixed(1) + 'px');
        id = 0;
      };
      const mover = (e) => {
        const r = el.getBoundingClientRect();
        mx = e.clientX - r.left; my = e.clientY - r.top;
        if (!id) id = requestAnimationFrame(pinta);
      };
      el.addEventListener('pointerenter', (e) => { el.classList.add('is-hot'); mover(e); });
      el.addEventListener('pointermove', mover, { passive: true });
      el.addEventListener('pointerleave', () => { el.classList.remove('is-hot'); });
    });
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) {
    $$('.magnetic').forEach((btn) => {
      let x = 0, y = 0, pressed = false;
      const apply = () => {
        btn.style.transform = (!x && !y && !pressed)
          ? '' : `translate(${x}px, ${y}px)${pressed ? ' scale(.97)' : ''}`;
      };
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        x = (e.clientX - r.left - r.width / 2) * 0.16;
        y = (e.clientY - r.top - r.height / 2) * 0.28;
        apply();
      });
      btn.addEventListener('pointerdown', () => { pressed = true; apply(); });
      btn.addEventListener('pointerup', () => { pressed = false; apply(); });
      btn.addEventListener('pointercancel', () => { pressed = false; apply(); });
      btn.addEventListener('pointerleave', () => { x = 0; y = 0; pressed = false; apply(); });
    });

    /* ---------- tilt ---------- */
    $$('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1000px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 7).toFixed(2)}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- hero: la lectura, dibujada ---------- */
  const chart = $('.ticket__chart');
  if (chart) {
    const ctx = chart.getContext('2d');
    const AMB = '#f4921c';
    const CREAM = '245,242,235';
    let W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1);
    let foco = null;                 // 'tp' | 'sl': el nivel que mira el puntero
    let idx = 0;                     // escena en curso
    const par = { x: 0, y: 0 };      // parallax suavizado, en px de canvas
    const parT = { x: 0, y: 0 };     // destino del parallax
    const hit = { tp: 0, sl: 0 };    // altura de cada nivel, para elegir el foco

    const rnd = (n) => { let s = n >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };

    const hacer = (n, base, drift, vol, retro, agotada) => {
      const r = rnd(n); const out = []; let p = base;
      for (let i = 0; i < 46; i++) {
        let d = drift + (r() - .5) * vol;
        if (retro && i >= 27 && i <= 32) d -= drift * 2.2;
        const o = p, c = p + d;
        out.push({ o, c, h: Math.max(o, c) + r() * vol * .85, l: Math.min(o, c) - r() * vol * .85 });
        p = c;
      }
      if (agotada) { const v = out[45]; v.h += vol * 2.6; v.l -= vol * 2.4; }
      return out;
    };

    const escenas = [
      { velas: hacer(7, .34, .0105, .026, true, false), lectura: true },
      { velas: hacer(41, .55, .0009, .030, false, true), lectura: false }
    ].map((e) => {
      const cierre = e.velas[45].c;
      const alto = Math.max.apply(null, e.velas.map((v) => v.h));
      const bajo = Math.min.apply(null, e.velas.map((v) => v.l));
      let tp, sl;
      if (e.lectura) {
        tp = cierre + .052;
        sl = Math.min.apply(null, e.velas.slice(33).map((v) => v.l)) - .014;
      } else {
        tp = alto + .003;
        sl = alto - .009;
      }
      return Object.assign({}, e, { tp, sl, lo: Math.min(bajo, sl), hi: Math.max(alto, tp) });
    });

    const resize = () => {
      const r = chart.getBoundingClientRect();
      W = r.width; H = r.height;
      dpr = Math.min(2, devicePixelRatio || 1);
      chart.width = Math.round(W * dpr); chart.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener('resize', resize);

    const ease = (x) => 1 - Math.pow(1 - x, 3);
    const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

    const texto = (t, x, y, o) => {
      const op = o || {};
      ctx.font = `${op.weight || 600} ${op.size || 9}px "Inter", system-ui, sans-serif`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${op.track || 1.1}px`;
      ctx.fillStyle = op.color || `rgba(${CREAM},.45)`;
      ctx.textAlign = op.align || 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(t, x, y);
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    };

    const escena = (e, t) => {
      const pad = { t: 26, r: 6, b: 14, l: 4 };
      const step = (W - pad.l - pad.r) / e.velas.length;
      const y = (v) => pad.t + (e.hi - v) / (e.hi - e.lo) * (H - pad.t - pad.b);
      const ancho = Math.max(2, step * .58);

      /* reveal */
      const pVela = ease(clamp(t / 1100, 0, 1));
      const nVela = Math.round(pVela * e.velas.length);
      const pNivel = ease(clamp((t - 1050) / 620, 0, 1));
      const salida = t > 6100 ? clamp((t - 6100) / 420, 0, 1) : 0;

      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.translate(par.x, par.y);
      ctx.globalAlpha = 1 - salida;

      /* grid */
      ctx.strokeStyle = `rgba(${CREAM},.055)`; ctx.lineWidth = 1;
      for (let g = 0; g < 4; g++) {
        const gy = Math.round(pad.t + g * (H - pad.t - pad.b) / 3) + .5;
        ctx.beginPath(); ctx.moveTo(pad.l, gy); ctx.lineTo(W - pad.r, gy); ctx.stroke();
      }

      /* zona entre objetivo e invalidación */
      if (e.lectura && pNivel > 0) {
        const ytp = y(e.tp), ysl = y(e.sl);
        const gr = ctx.createLinearGradient(0, ytp, 0, ysl);
        gr.addColorStop(0, `rgba(244,146,28,${.10 * pNivel})`);
        gr.addColorStop(1, `rgba(244,146,28,${.015 * pNivel})`);
        ctx.fillStyle = gr;
        ctx.fillRect(pad.l, ytp, W - pad.l - pad.r, (ysl - ytp) * pNivel);
      }

      /* velas */
      for (let i = 0; i < nVela; i++) {
        const v = e.velas[i];
        const x = pad.l + (i + .5) * step;
        const sube = v.c >= v.o;
        const col = sube ? '244,146,28' : CREAM;
        const al = sube ? .85 : .3;
        ctx.strokeStyle = `rgba(${col},${al})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(Math.round(x) + .5, y(v.h)); ctx.lineTo(Math.round(x) + .5, y(v.l)); ctx.stroke();
        const yo = y(v.o), yc = y(v.c);
        ctx.fillStyle = `rgba(${col},${al})`;
        ctx.fillRect(x - ancho / 2, Math.min(yo, yc), ancho, Math.max(1.2, Math.abs(yc - yo)));
      }

      /* niveles */
      if (pNivel > 0) {
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 1;
        const x2 = pad.l + (W - pad.l - pad.r) * pNivel;
        const linea = (val, color, on) => {
          const yy = Math.round(y(val)) + .5;
          ctx.strokeStyle = color;
          ctx.lineWidth = on ? 1.8 : 1;
          ctx.beginPath(); ctx.moveTo(pad.l, yy); ctx.lineTo(x2, yy); ctx.stroke();
          return yy;
        };
        if (e.lectura) {
          const onTp = foco === 'tp', onSl = foco === 'sl';
          const ytp = linea(e.tp, onTp ? 'rgba(244,146,28,1)' : onSl ? 'rgba(244,146,28,.3)' : 'rgba(244,146,28,.75)', onTp);
          const ysl = linea(e.sl, onSl ? `rgba(${CREAM},.9)` : onTp ? `rgba(${CREAM},.18)` : `rgba(${CREAM},.4)`, onSl);
          hit.tp = ytp; hit.sl = ysl;
          if (pNivel > .7) {
            texto('OBJETIVO · 0,5 ATR', W - pad.r, ytp - 9, { color: onTp ? 'rgba(244,146,28,1)' : onSl ? 'rgba(244,146,28,.38)' : 'rgba(244,146,28,.95)', align: 'right', weight: onTp ? 700 : 600 });
            texto('INVALIDACIÓN · 1,25 ATR', W - pad.r, ysl + 10, { color: onSl ? `rgba(${CREAM},.95)` : onTp ? `rgba(${CREAM},.24)` : `rgba(${CREAM},.5)`, align: 'right', weight: onSl ? 700 : 600 });
          }
        } else {
          const ytp = linea(e.tp, `rgba(${CREAM},.42)`);
          const ysl = linea(e.sl, `rgba(${CREAM},.42)`);
          if (pNivel > .7) {
            texto('HUECO 0,2 ATR · NO LLEGA A 0,5', W - pad.r, (ytp + ysl) / 2 - 10, { color: 'rgba(244,146,28,.95)', align: 'right' });
          }
        }
        ctx.restore();
      }

      /* chip de estado */
      if (t > 900) {
        const etiqueta = e.lectura ? 'LECTURA PUBLICADA' : 'SE ABSTIENE';
        ctx.font = '600 9px "Inter", system-ui, sans-serif';
        if ('letterSpacing' in ctx) ctx.letterSpacing = '1.3px';
        const w = ctx.measureText(etiqueta).width + 20;
        ctx.fillStyle = e.lectura ? 'rgba(244,146,28,.12)' : `rgba(${CREAM},.07)`;
        ctx.strokeStyle = e.lectura ? 'rgba(244,146,28,.5)' : `rgba(${CREAM},.22)`;
        ctx.lineWidth = 1;
        const r = 4, x0 = pad.l, y0 = 4, hh = 17;
        ctx.beginPath();
        ctx.moveTo(x0 + r, y0); ctx.lineTo(x0 + w - r, y0); ctx.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
        ctx.lineTo(x0 + w, y0 + hh - r); ctx.quadraticCurveTo(x0 + w, y0 + hh, x0 + w - r, y0 + hh);
        ctx.lineTo(x0 + r, y0 + hh); ctx.quadraticCurveTo(x0, y0 + hh, x0, y0 + hh - r);
        ctx.lineTo(x0, y0 + r); ctx.quadraticCurveTo(x0, y0, x0 + r, y0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = e.lectura ? 'rgba(244,146,28,.95)' : `rgba(${CREAM},.55)`;
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(etiqueta, x0 + 10, y0 + hh / 2 + .5);
        if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    };

    const retrato = chart.closest('.ticket');
    const motivo = retrato ? retrato.querySelector('.ticket__v') : null;
    const MOTIVOS = ['rechazo en el mínimo previo, impulso fresco', 'rango agotado: el objetivo no cabe'];
    /* El motivo cambia con el nivel que mira el puntero: cada línea dice qué
       la sostiene, no solo dónde está. */
    const MOTIVO_NIVEL = {
      tp: 'cabe antes de agotar el recorrido diario',
      sl: 'detrás del mínimo que rompe la idea'
    };
    const pintaMotivo = () => {
      if (!motivo) return;
      motivo.textContent = foco && escenas[idx].lectura ? MOTIVO_NIVEL[foco] : MOTIVOS[idx];
    };

    if (reduce) {
      escena(escenas[0], 2000);
      // Un cambio de tamaño limpia el canvas: se vuelve a pintar la escena fija.
      addEventListener('resize', () => escena(escenas[0], 2000));
    } else {
      let visible = false, t0 = performance.now(), raf2 = null;
      const ciclo = (now) => {
        if (!visible) { raf2 = null; return; }
        const t = now - t0;
        par.x += (parT.x - par.x) * .12;
        par.y += (parT.y - par.y) * .12;
        escena(escenas[idx], t);
        if (t > 6520) {
          idx = (idx + 1) % escenas.length;
          t0 = now;
          foco = null;
          pintaMotivo();
        }
        raf2 = requestAnimationFrame(ciclo);
      };
      const arranca = () => { if (visible && raf2 === null) { t0 = performance.now(); raf2 = requestAnimationFrame(ciclo); } };
      const hio = new IntersectionObserver((es) => {
        es.forEach((e) => { visible = e.isIntersecting; arranca(); });
      }, { threshold: 0.05 });
      hio.observe(chart);
      document.addEventListener('visibilitychange', () => {
        visible = !document.hidden && chart.getBoundingClientRect().top < innerHeight;
        arranca();
      });

      /* Puntero sobre la tarjeta: parallax corto y foco del nivel más cercano.
         En táctil no hay hover, así que esto no se engancha y nada se rompe. */
      const hero = $('.hero');
      if (fine && hero && retrato) {
        const suelta = () => {
          foco = null;
          parT.x = 0; parT.y = 0;
          retrato.style.setProperty('--px', '0px');
          retrato.style.setProperty('--py', '0px');
          pintaMotivo();
        };
        hero.addEventListener('pointermove', (ev) => {
          const r = retrato.getBoundingClientRect();
          const dentro = ev.clientX > r.left - 30 && ev.clientX < r.right + 30 &&
                         ev.clientY > r.top - 30 && ev.clientY < r.bottom + 30;
          if (!dentro) { if (foco || parT.x || parT.y) suelta(); return; }
          const px = (ev.clientX - r.left) / r.width - .5;
          const py = (ev.clientY - r.top) / r.height - .5;
          parT.x = -px * 14;
          parT.y = -py * 10;
          retrato.style.setProperty('--px', (px * -10).toFixed(2) + 'px');
          retrato.style.setProperty('--py', (py * -7).toFixed(2) + 'px');
          if (escenas[idx].lectura) {
            const cy = ev.clientY - chart.getBoundingClientRect().top;
            const nuevo = Math.abs(cy - hit.tp) <= Math.abs(cy - hit.sl) ? 'tp' : 'sl';
            if (nuevo !== foco) { foco = nuevo; pintaMotivo(); }
          } else if (foco) { foco = null; pintaMotivo(); }
        }, { passive: true });
        hero.addEventListener('pointerleave', suelta);
      }
    }
  }

  /* ---------- hero: la tarjeta se acomoda al bajar ---------- */
  const ticketEl = $('.ticket');
  if (ticketEl && !reduce) {
    let sraf = null;
    const acomoda = () => {
      const p = Math.min(1, Math.max(0, scrollY / Math.max(1, innerHeight * .85)));
      ticketEl.style.setProperty('--sy', (p * -18).toFixed(2) + 'px');
      ticketEl.style.setProperty('--sr', (p * 1.1).toFixed(2) + 'deg');
      sraf = null;
    };
    addEventListener('scroll', () => { if (!sraf) sraf = requestAnimationFrame(acomoda); }, { passive: true });
    acomoda();
  }
})();
