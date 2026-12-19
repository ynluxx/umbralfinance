/* Velo de entrada: una vez por sesión, solo si hay JS y no se pide movimiento reducido.
   Archivo externo para cumplir la CSP `script-src 'self'`; no debilita la CSP. */
try {
  if (!sessionStorage.getItem('umbral-intro') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    sessionStorage.setItem('umbral-intro', '1');
    document.documentElement.classList.add('intro-on');
    // El velo dura 1000 ms: el listener se registra aquí para no perder el
    // animationend si umbral.js (al final del body) aún no está enlazado.
    document.addEventListener('animationend', (event) => {
      if (event.animationName === 'introVeil') document.documentElement.classList.remove('intro-on');
    }, true);
    setTimeout(() => document.documentElement.classList.remove('intro-on'), 1300);
  }
} catch (e) {}

/* Capa cinematográfica: si el HTML publicado aún no trae el marcado nuevo
   (ola en canvas, cinta de datos, marca del pie), lo completa al cargar.
   En la copia local el marcado ya está y esta función no hace nada. */
document.addEventListener('DOMContentLoaded', () => {
  try {
    /* Fondo tinta antes del primer pintado y favicon vectorial. */
    document.documentElement.style.background = '#0f0e0c';
    if (!document.querySelector('link[href="favicon.svg"]')) {
      const ico = document.createElement('link');
      ico.rel = 'icon'; ico.type = 'image/svg+xml'; ico.href = 'favicon.svg';
      document.head.appendChild(ico);
    }
    /* El diagrama publicado sin clases recibe las que anima diagrama.css. */
    const dia = document.querySelector('.diagram');
    if (dia) {
      const rect = dia.querySelector('svg > rect');
      if (rect && !rect.classList.contains('diagram__band')) rect.classList.add('diagram__band');
      const tp = dia.querySelector('svg > line[stroke-dasharray="6 5"]');
      if (tp && !tp.classList.contains('diagram__tp')) tp.classList.add('diagram__tp');
      const tpLabel = dia.querySelector('svg > text:first-of-type');
      if (tpLabel && !tpLabel.classList.contains('diagram__tp-label')) tpLabel.classList.add('diagram__tp-label');
    }
  } catch (e) {}
  const hero = document.querySelector('.hero');
  if (!hero || hero.querySelector('.hero__wave')) return;
  try {
    const canvas = document.createElement('canvas');
    canvas.className = 'hero__wave';
    canvas.setAttribute('aria-hidden', 'true');
    hero.insertBefore(canvas, hero.firstChild);
    const strip = hero.querySelector('.hero__strip');
    const ticket = hero.querySelector('.ticket');
    if (strip && ticket && ticket.parentElement === hero) ticket.insertAdjacentElement('afterend', strip);
    const band = document.createElement('div');
    band.className = 'cine-marquee';
    band.setAttribute('aria-hidden', 'true');
    const track = document.createElement('div');
    track.className = 'cine-marquee__track';
    const items = [
      ['TP y SL visibles', 1],
      ['80 instrumentos activos: 34 cripto · 24 forex · 10 índices · 12 materias primas', 0],
      ['Acierto medido 65,42 %', 1],
      ['838 de 1.281 lecturas resueltas · IC 95 % Wilson 62,77 – 67,97 %', 0],
      ['Muestra histórica: 91 instrumentos · 87.301 abstenciones aparte', 0],
      ['Abstenciones con motivo', 1],
      ['Ventana fija de 60 velas · histórico desde 2018', 0],
      ['Cobertura ampliable', 1],
      ['Holdout V5 intacto hasta 2027-01-15', 0]
    ];
    for (let n = 0; n < 2; n++) items.forEach(([txt, em]) => {
      const s = document.createElement('span');
      if (em) { const i = document.createElement('i'); i.textContent = txt; s.appendChild(i); }
      else s.textContent = txt;
      track.appendChild(s);
    });
    band.appendChild(track);
    hero.insertAdjacentElement('afterend', band);
    const foot = document.querySelector('.foot');
    if (foot && !foot.querySelector('.foot__mark')) {
      const m = document.createElement('p');
      m.className = 'foot__mark'; m.setAttribute('aria-hidden', 'true'); m.textContent = 'Umbral';
      foot.appendChild(m);
    }
    const fine = document.querySelector('.honesty__fine');
    if (fine) fine.textContent = fine.textContent.replace('El tramo de validación final está cerrado hasta su fecha.', 'El tramo de validación final (Holdout V5) está intacto hasta 2027-01-15.');
    document.documentElement.style.background = '#0f0e0c';
    const s = document.createElement('script');
    s.src = 'cine.js'; s.defer = true; document.body.appendChild(s);
  } catch (e) {}
});
