// Local preview: serves ./app at /app/ and a mirror folder (data + fonts copied from the live site) for everything else.
// Usage: node tools/dev-server.cjs <mirror-dir> [port]
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), mirror = path.resolve(process.argv[2] || 'mirror'), port = +process.argv[3] || 8080;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/app') { res.writeHead(301, { location: '/app/' }); return res.end(); }
  let file = p.startsWith('/app/') ? path.join(root, p) : path.join(mirror, p);
  if (file.endsWith('/')) file += 'index.html';
  if (!file.startsWith(root) && !file.startsWith(mirror)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'content-type': 'text/html' }); return res.end('<h1>Not in local preview</h1><p>' + p + ' lives on the real website.</p>'); }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(buf);
  });
}).listen(port, () => console.log('http://localhost:' + port + '/app/'));
