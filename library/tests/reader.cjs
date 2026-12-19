// Reader end-to-end test on a phone-sized screen: every toolbar button, back, contents, search, focus mode, resume.
// Run against a local server: npx wrangler pages dev dist --port 8788, then node tests/reader.cjs
const { chromium } = require('playwright');
const out = require('os').tmpdir() + '/';
const B = process.env.BASE || 'http://127.0.0.1:8788';
const ok = (n, c) => console.log((c ? 'PASS ' : 'FAIL ') + n);
(async () => {
  process.on('unhandledRejection', (e) => { console.log('FAIL crashed: ' + e.message); process.exit(1); });
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 760 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p = await c.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push('pageerror ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  // 1. Back from a direct open goes to the book page
  await p.goto(B + '/read/?id=1342'); await p.waitForSelector('.reader-body h1, .reader-body h2', { timeout: 20000 });
  const href = await p.getAttribute('[data-r-back]', 'href'); ok('back href is book page (' + href + ')', href === '/ebook/1342/');
  await Promise.all([p.waitForURL((u) => !String(u).includes('/read/'), { timeout: 20000 }).catch(() => {}), p.tap('[data-r-back]')]);
  ok('back from direct open leaves reader (' + p.url() + ')', !p.url().includes('/read/'));
  // 2. Back after coming from a site page returns there
  await p.goto(B + '/browse/'); await p.evaluate(() => { location.href = '/read/?id=1342'; });
  await p.waitForSelector('.reader-body h2', { timeout: 20000 });
  await Promise.all([p.waitForURL((u) => String(u).includes('/browse/'), { timeout: 20000 }).catch(() => {}), p.tap('[data-r-back]')]);
  ok('back returns to previous page (' + p.url() + ')', p.url().includes('/browse/'));
  await p.goto(B + '/read/?id=1342'); await p.waitForSelector('.reader-body h2', { timeout: 20000 });
  // 3. Text size
  const fs0 = await p.evaluate(() => getComputedStyle(document.querySelector('.reader-body')).fontSize);
  await p.tap('[data-r="bigger"]'); await p.waitForTimeout(200);
  const fs1 = await p.evaluate(() => getComputedStyle(document.querySelector('.reader-body')).fontSize);
  ok(`A+ grows text ${fs0} -> ${fs1}`, parseFloat(fs1) > parseFloat(fs0));
  await p.tap('[data-r="smaller"]'); await p.waitForTimeout(200);
  const fs2 = await p.evaluate(() => getComputedStyle(document.querySelector('.reader-body')).fontSize);
  ok('A- shrinks text', parseFloat(fs2) < parseFloat(fs1));
  // 4. Theme
  await p.tap('[data-r="theme"]'); ok('theme toggles dark', await p.evaluate(() => document.documentElement.classList.contains('dark')));
  await p.screenshot({ path: out + 'dark.png' });
  await p.tap('[data-r="theme"]'); ok('theme toggles back', !(await p.evaluate(() => document.documentElement.classList.contains('dark'))));
  // 5. Contents
  await p.waitForTimeout(2000);
  await p.tap('[data-r="toc"]'); ok('toc opens', await p.isVisible('[data-r-toc]'));
  await p.screenshot({ path: out + 'toc.png' });
  const y0 = await p.evaluate(() => scrollY);
  const links = await p.$$('[data-r-toc] li a'); ok('toc has chapters (' + links.length + ')', links.length > 5);
  await links[Math.min(20, links.length - 1)].tap(); await p.waitForTimeout(500);
  ok('toc link jumps and closes', (await p.evaluate(() => scrollY)) > y0 + 500 && !(await p.isVisible('[data-r-toc]')));
  ok('no hash added to URL', !p.url().includes('#'));
  await p.tap('[data-r="toc"]').catch(() => {});
  if (!(await p.isVisible('[data-r-toc]'))) { await p.evaluate(() => scrollBy(0, -50)); await p.waitForTimeout(400); await p.tap('[data-r="toc"]'); }
  await p.tap('[data-r-scrim]', { position: { x: 370, y: 400 } }); ok('tap outside closes toc', !(await p.isVisible('[data-r-toc]')));
  // 6. Find
  await p.evaluate(() => scrollBy(0, -50)); await p.waitForTimeout(400);
  await p.tap('[data-r="find"]'); ok('find opens', await p.isVisible('[data-r-find] input'));
  await p.fill('[data-r-find] input', 'Darcy'); await p.press('[data-r-find] input', 'Enter'); await p.waitForTimeout(300);
  const h1 = await p.textContent('[data-r-hits]'); ok('find counts hits (' + h1 + ')', /^1 \/ \d+/.test(h1));
  await p.tap('[data-f="next"]'); ok('next match', (await p.textContent('[data-r-hits]')).startsWith('2 /'));
  await p.tap('[data-f="prev"]'); ok('prev match', (await p.textContent('[data-r-hits]')).startsWith('1 /'));
  await p.screenshot({ path: out + 'find.png' });
  await p.tap('[data-f="close"]'); ok('close clears marks', !(await p.isVisible('[data-r-find]')) && (await p.$$('mark.find')).length === 0);
  // 7. Bookmark
  await p.tap('[data-r="mark"]'); ok('bookmark on', (await p.textContent('[data-r="mark"]')) === '★');
  await p.tap('[data-r="mark"]'); ok('bookmark off', (await p.textContent('[data-r="mark"]')) === '☆');
  // 8. Focus mode
  await p.mouse.wheel(0, 1200); await p.waitForTimeout(600);
  ok('focus mode hides bars', await p.evaluate(() => document.documentElement.classList.contains('reading-focus')));
  await p.tap('.reader-body p >> nth=40'); await p.waitForTimeout(400);
  ok('tap shows bars', !(await p.evaluate(() => document.documentElement.classList.contains('reading-focus'))));
  // 9. Resume
  await p.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.3)); await p.waitForTimeout(1200);
  await p.reload(); await p.waitForSelector('.r-resume', { timeout: 20000 }); await p.waitForTimeout(1800);
  const f = await p.evaluate(() => scrollY / (document.documentElement.scrollHeight - innerHeight));
  ok('resumes near 30% (' + f.toFixed(2) + ')', Math.abs(f - 0.3) < 0.03);
  await p.screenshot({ path: out + 'resume.png' });
  ok('no JS/CSP errors' + (errs.length ? ': ' + errs.join(' | ') : ''), errs.filter((e) => !/everyayah|favicon/.test(e)).length === 0);
  await b.close();
})();
