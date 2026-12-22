import { readFileSync, writeFileSync } from 'node:fs';

const ruta = 'index.html';
let html = readFileSync(ruta, 'utf8');
if (html.includes('class="marca3d"')) {
  console.log('Ya aplicado; sin cambios.');
  process.exit(0);
}
const cssAncla = '<link rel="stylesheet" href="umbral.css">\n';
const htmlAncla = '<div class="grain" aria-hidden="true"></div>\n';
const jsAncla = '<script src="umbral.js"></script>\n';
for (const a of [cssAncla, htmlAncla, jsAncla]) {
  if (!html.includes(a)) { console.error('Falta ancla: ' + a.trim()); process.exit(1); }
}
const marca = `
<div class="marca3d" aria-hidden="true">
  <div class="marca3d__pieza">
    <svg class="marca3d__capa marca3d__capa--izq" viewBox="0 0 64 64" focusable="false" aria-hidden="true">
      <defs><linearGradient id="m3d-izq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f5f2eb" stop-opacity=".11"/><stop offset=".55" stop-color="#f5f2eb" stop-opacity=".05"/><stop offset="1" stop-color="#f5f2eb" stop-opacity=".018"/></linearGradient></defs>
      <path d="M6 52 L24 12 L36 12 L18 52 Z" fill="url(#m3d-izq)" stroke="#f5f2eb" stroke-opacity=".10" stroke-width=".3"/>
    </svg>
    <svg class="marca3d__capa marca3d__capa--linea" viewBox="0 0 64 64" focusable="false" aria-hidden="true">
      <defs><linearGradient id="m3d-linea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4921c" stop-opacity=".34"/><stop offset=".6" stop-color="#f4921c" stop-opacity=".19"/><stop offset="1" stop-color="#f4921c" stop-opacity=".1"/></linearGradient></defs>
      <path d="M37 12 L43 12 L25 52 L19 52 Z" fill="url(#m3d-linea)" stroke="#f4921c" stroke-opacity=".14" stroke-width=".25"/>
    </svg>
    <svg class="marca3d__capa marca3d__capa--der" viewBox="0 0 64 64" focusable="false" aria-hidden="true">
      <defs><linearGradient id="m3d-der" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f5f2eb" stop-opacity=".075"/><stop offset=".55" stop-color="#f5f2eb" stop-opacity=".032"/><stop offset="1" stop-color="#f5f2eb" stop-opacity=".012"/></linearGradient></defs>
      <path d="M44 12 L60 12 L42 52 L26 52 Z" fill="url(#m3d-der)" stroke="#f5f2eb" stroke-opacity=".08" stroke-width=".3"/>
    </svg>
  </div>
</div>
`;
html = html.replace(cssAncla, cssAncla + '<link rel="stylesheet" href="logo-3d.css">\n');
html = html.replace(htmlAncla, htmlAncla + marca);
html = html.replace(jsAncla, jsAncla + '<script src="logo-3d.js" defer></script>\n');
writeFileSync(ruta, html);
console.log('index.html actualizado.');
