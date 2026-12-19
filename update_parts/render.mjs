import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const root = process.cwd();
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto(pathToFileURL(path.join(root, 'update_parts/og-card.html')).href, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);
const info = await page.evaluate(() => ({
  w: document.body.scrollWidth,
  h: document.body.scrollHeight,
  fontsOk: [...document.fonts].every(f => f.status === 'loaded'),
  fonts: [...document.fonts].map(f => `${f.family} ${f.weight} ${f.style}: ${f.status}`),
  ctaBottom: Math.round(document.querySelector('.cta-row').getBoundingClientRect().bottom),
}));
console.log(JSON.stringify(info, null, 2));
if (info.w !== 1200 || info.h !== 630 || !info.fontsOk || info.ctaBottom > 630) {
  throw new Error('Tarjeta OG fuera de medida o fuentes sin cargar');
}
await page.screenshot({ path: path.join(root, 'og-image.png'), fullPage: false });
await browser.close();
