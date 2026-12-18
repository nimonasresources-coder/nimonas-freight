// Renders the NIMONAS logo into the PNG icons the app needs. Run: node tools/make-icons.cjs
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const out = path.join(__dirname, '..', 'app', 'icons');
const inner = fs.readFileSync(path.join(out, 'logo.svg'), 'utf8').replace(/<svg[^>]*>|<\/svg>/g, '');
const sizes = [['icon-192.png', 192, false], ['icon-512.png', 512, false], ['icon-maskable-512.png', 512, true], ['apple-touch-icon.png', 180, true], ['favicon-48.png', 48, false]];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [name, s, full] of sizes) {
    // maskable: full-bleed green background, logo inside the 80% safe zone
    const svg = full
      ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="${s}" height="${s}"><rect width="40" height="40" fill="#173d31"/><g transform="translate(6 6) scale(.7)">${inner.replace(/<rect[^>]*\/>/, '')}</g></svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="${s}" height="${s}">${inner}</svg>`;
    await p.setViewportSize({ width: s, height: s });
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
    await p.screenshot({ path: path.join(out, name), omitBackground: true, clip: { x: 0, y: 0, width: s, height: s } });
  }
  await b.close();
})();
