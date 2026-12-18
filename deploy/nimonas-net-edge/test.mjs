// Runs worker.js in Node against the live site (HTMLRewriter replaced by a small stand-in) and checks each case.
import worker from './worker.js';
globalThis.HTMLRewriter = class { on(sel, h) { this.h = h; return this; } transform(res) { const h = this.h; return new Response(res.body.pipeThrough(new TransformStream({ s: '', transform(c, ctl) { this.s = (this.s || '') + new TextDecoder().decode(c); }, flush(ctl) { let note = ''; h.element({ prepend: (x) => { note = x; } }); ctl.enqueue(new TextEncoder().encode(this.s.replace(/<body([^>]*)>/, (m) => m + note))); } })), res); } };
const real = globalThis.fetch;
const cases = [
  ['https://www.nimonas.net/fcl-lcl?x=1', 301, 'https://nimonas.net/fcl-lcl?x=1'],
  ['https://nimonas.net/', 200], ['https://nimonas.net/desk/', 200], ['https://nimonas.net/admin/', 200], ['https://nimonas.net/rfq', 200],
  ['https://nimonas.net/fcl-lcl', 200], ['https://nimonas.net/knowledge/', 200], ['https://nimonas.net/manifest.webmanifest', 200], ['https://nimonas.net/img/hero.webp', 200],
  ['https://nimonas.net/DESK/', 301, 'https://nimonas.net/desk/'], ['https://nimonas.net/DESK', 301, 'https://nimonas.net/desk/'], ['https://nimonas.net/Desk/', 301, 'https://nimonas.net/desk/'],
  ['https://nimonas.net/FCL-LCL', 301, 'https://nimonas.net/fcl-lcl'],
  ['https://nimonas.net/this-page-does-not-exist', 404], ['https://nimonas.net/Nothing-Here', 404],
  ['https://nimonas.net/desk', 308], ['https://nimonas.net/privacy.html', 308],
];
let fail = 0;
for (const [u, st, loc] of cases) {
  const res = await worker.fetch(new Request(u, { redirect: 'manual' }), {});
  const body = res.status === 404 ? await res.text() : '';
  const ok = res.status === st && (!loc || res.headers.get('location') === loc) && (st !== 404 || body.includes('Page not found'));
  if (!ok) fail++;
  console.log(ok ? 'PASS' : 'FAIL', res.status, u.replace('https://', ''), res.headers.get('location') || '', st === 200 ? [res.headers.get('strict-transport-security') ? 'hsts' : '', res.headers.get('x-frame-options') || ''].join(' ') : '');
}
console.log(fail ? fail + ' failed' : 'all passed');
