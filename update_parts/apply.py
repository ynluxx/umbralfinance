from pathlib import Path

p = Path('index.html')
h = p.read_text(encoding='utf-8')

old_alt = 'content="Portada de Umbral Finance: el titular y la tarjeta con una lectura en velas de EURUSDT."'
new_alt = 'content="Tarjeta de Umbral Finance: analizador técnico de mercado; muestra cerrada de 1.281 lecturas resueltas de 91 instrumentos; IC 95 % de 62,77–67,97 %; el intervalo cruza 64,10 % y no demuestra ventaja; llamada a pedir el aviso por WhatsApp al +56 9 4097 1660."'
assert h.count(old_alt) == 1, f'og:image:alt esperado 1, encontrado {h.count(old_alt)}'
h = h.replace(old_alt, new_alt)

old_log = '''          <li><time datetime="2026-12-19">19-12-2026</time> Preguntas frecuentes con las cifras y sus límites; método del intervalo (Wilson 95 %) y caveat de independencia; Holdout V5 explícito en el texto; CTA de WhatsApp al +56 9 4097 1660; metadatos para compartir con muestra, intervalo y límite. Las cifras del analizador no cambiaron.</li>
        </ul>'''
new_log = '''          <li><time datetime="2026-12-19">19-12-2026</time> Preguntas frecuentes con las cifras y sus límites; método del intervalo (Wilson 95 %) y caveat de independencia; Holdout V5 explícito en el texto; CTA de WhatsApp al +56 9 4097 1660; metadatos para compartir con muestra, intervalo y límite. Las cifras del analizador no cambiaron.</li>
          <li><time datetime="2026-12-19">19-12-2026</time> Imagen social regenerada con el mensaje actual: qué es Umbral, muestra, intervalo, límite y llamada a WhatsApp; sin cambios en las cifras.</li>
        </ul>'''
assert h.count(old_log) == 1, f'registro esperado 1, encontrado {h.count(old_log)}'
h = h.replace(old_log, new_log)

p.write_text(h, encoding='utf-8')
print('index.html actualizado')
