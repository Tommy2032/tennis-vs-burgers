// tools/level2_gfx_capture.js - dev only: serves dist_html5/ and screenshots Level 2 (TMPTEST ?l2 hook in loader.script).
//   node tools/level2_gfx_capture.js <out_dir> <query> <t1,t2,...seconds or d=metres list> [w h]
// e.g. node tools/level2_gfx_capture.js shots "l2&bot&seed=5" d=10,30,60
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const puppeteer = require('./node_modules/puppeteer-core');
const ROOT = path.resolve(__dirname, '..', 'dist_html5', 'Tennis vs Burgers');
const [OUT, Q, WHEN, W, H] = [process.argv[2] || 'shots', process.argv[3] || 'l2&bot&seed=5', process.argv[4] || 't=3,6', +(process.argv[5] || 720), +(process.argv[6] || 1280)];
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(8893);
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  const log = [];
  let d = 0, state = '';
  page.on('console', m => { const t = m.text(); log.push(t); const mm = t.match(/TMPTEST L2 d=([\d.]+).*st=(\w+)/); if (mm) { d = +mm[1]; state = mm[2]; } });
  page.on('pageerror', e => log.push('PAGEERROR ' + e.message));
  await page.goto(`http://localhost:8893/index.html?${Q}`, { waitUntil: 'load' });
  // test mode: the dimming filter off (F1) once the game runs (Level 2 logs TMPTEST lines; otherwise after 5 s)
  for (let i = 0; i < 100 && !log.some(l => /TMPTEST L2/.test(l)); i++) await new Promise(r => setTimeout(r, 50));
  await page.focus('#canvas'); await page.keyboard.down('F1'); await new Promise(r => setTimeout(r, 120)); await page.keyboard.up('F1');
  const kind = WHEN.split('=')[0], vals = WHEN.split('=')[1].split(',').map(Number);
  const t0 = Date.now();
  for (const v of vals) {
    while (true) {
      const cur = kind === 't' ? (Date.now() - t0) / 1000 : d;
      if (cur >= v) break;
      if (Date.now() - t0 > 120000) break;
      await new Promise(r => setTimeout(r, 30));
    }
    const name = `${kind}${v}.png`;
    const c = await page.$('#canvas');
    await c.screenshot({ path: path.join(OUT, name) });
    console.log('shot', name, 'd=', d, state);
  }
  fs.writeFileSync(path.join(OUT, 'console.log'), log.join('\n'));
  const errs = log.filter(l => /ERROR|PAGEERROR/.test(l));
  console.log('errors:', errs.length); errs.slice(0, 20).forEach(e => console.log('  ', e));
  await browser.close(); srv.close();
})();
