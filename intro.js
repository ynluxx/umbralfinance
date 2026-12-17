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
