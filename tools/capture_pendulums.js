'use strict';
// Frames of the vine curtain / hanging log of Level 2 from a real HTML5 debug bundle (contact sheet: tools/pendulum_contact_sheet.js).
//   node tools/capture_pendulums.js <bundle dir> <out dir> [only: far|phases|hero|fail]
// Uses the test hooks of the page (?l2&bot&pdlog [&hitbox] [&pph=k] [&fail=vine|swinger]) on a virtual clock (1/60 s per stepped
// frame) and the per-frame "PDTEST" lines of level2_director. The showcase puts the vine at 30.5 m and the log at 41 m.
// Needs a debug bundle: java -cp <defold jar> com.dynamo.bob.Bob --platform wasm-web --variant debug resolve build bundle ...
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require(path.resolve(__dirname, 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const dist = path.resolve(process.argv[2]);
const out = path.resolve(process.argv[3]);
const only = process.argv[4] || '';
const ROOT = fs.existsSync(path.join(dist, 'index.html')) ? dist : path.join(dist, 'Tennis vs Burgers');
fs.mkdirSync(out, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const fp = path.join(ROOT, p);
  if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});

const RE = /PDTEST d=([\d.]+) st=(\w+) hst=(\w+) y=([\d.-]+) ct=([\d.]+) av=([\d.-]+) al=([\d.-]+) cause=(\w+)/;
let browser, port, errors = [];

// one page run: returns { step(), cur, until(pred), shot(name) }
async function run(query) {
  const page = await browser.newPage();
  await page.setViewport({ width: 540, height: 960 });
  await page.evaluateOnNewDocument(() => {
    window.__vt = 1000; window.__cb = null;
    performance.now = () => window.__vt;
    Date.now = () => 1.7e12 + window.__vt;
    window.requestAnimationFrame = cb => { window.__cb = cb; return 1; };
    window.cancelAnimationFrame = () => { window.__cb = null; };
    window.__step = n => { for (let i = 0; i < n; i++) { const cb = window.__cb; if (!cb) return i; window.__cb = null; window.__vt += 1000 / 60; cb(window.__vt); } return n; };
  });
  const R = { page, cur: null, n: 0 };
  page.on('console', msg => {
    const t = msg.text(), m = t.match(RE);
    if (m) { R.cur = { d: +m[1], st: m[2], hst: m[3], y: +m[4], ct: +m[5], av: m[6] === '-' ? null : +m[6], al: m[7] === '-' ? null : +m[7], cause: m[8] }; R.n++; }
    else if (/ERROR|WARNING:/.test(t) && !/Failed to set group gain/.test(t)) errors.push(query + ': ' + t);
  });
  await page.goto(`http://localhost:${port}/index.html?${query}`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForSelector('#canvas', { timeout: 30000 });
  R.step = async n => { await page.evaluate(n => window.__step(n), n); await page.evaluate(() => 0); };
  // steps until pred(cur) (fast while far = pred.far(cur) is false), at most max frames
  R.until = async (pred, near, max = 4000) => {
    for (let i = 0; i < max; i++) {
      if (R.cur && pred(R.cur)) return true;
      await R.step(R.cur && near && !near(R.cur) ? 5 : 1);
      if (R.cur && R.cur.st !== 'run' && !/crash/.test(R.cur.st) && R.cur.st !== 'finish') { /* waiting for the run to start */ }
    }
    return false;
  };
  R.shot = async name => { await new Promise(r => setTimeout(r, 40)); await (await page.$('#canvas')).screenshot({ path: path.join(out, name + '.png') }); console.log('shot', name, JSON.stringify(R.cur)); };
  return R;
}

(async () => {
  await new Promise(r => server.listen(0, r));
  port = server.address().port;
  browser = await puppeteer.launch({
    executablePath: CHROME_PATH, headless: 'new',
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
  });
  const want = k => !only || only === k;
  const base = 'l2&bot&seed=1&pdlog';

  if (want('far')) {      // far / mid / near of both, then the hero under the bar / over the log (hitbox overlay on for those)
    for (const hb of [false, true]) {
      const R = await run(base + (hb ? '&hitbox' : ''));
      const tag = hb ? 'hb_' : '';
      const le = key => a => c => c[key] !== null && c[key] <= a, near = (key, a) => c => c[key] === null || c[key] < a + 3;
      const events = [   // in the order they happen (the log is 10.5 m behind the vine)
        ['vine_far', le('av')(24), near('av', 24), !hb], ['log_far', le('al')(24), near('al', 24), !hb],
        ['vine_mid', le('av')(12.5), near('av', 12.5), !hb], ['vine_near', le('av')(6), near('av', 6), !hb],
        ['log_mid', le('al')(12.5), near('al', 12.5), !hb],
        [`${tag}vine_slide`, c => c.av !== null && c.av <= 0.35 && c.hst === 'slide', near('av', 4), true],
        ['log_near', le('al')(6), near('al', 6), !hb],
        [`${tag}log_jump`, c => c.al !== null && c.al <= 0.25 && c.hst === 'jump' && c.y > 0.7, near('al', 4), true],
      ];
      for (const [nm, pred, nr, on] of events) if (on) { await R.until(pred, nr); await R.shot(nm); }
      await R.page.close();
    }
  }
  if (want('phases')) {   // the six phases (every 60 degrees of the swing) with the hitbox overlay, the hero 9 m away
    for (const k of [0, 2, 4, 6, 8, 10]) {
      const R = await run(`${base}&hitbox&pph=${k}`);
      await R.until(c => c.av !== null && c.av <= 9, c => c.av === null || c.av < 13);
      await R.shot(`phase_vine_${k}`);
      await R.until(c => c.al !== null && c.al <= 9, c => c.al === null || c.al < 13);
      await R.shot(`phase_log_${k}`);
      await R.page.close();
    }
  }
  if (want('fail')) {     // the hits: no input at the vine (fail=vine) / at the log (fail=swinger)
    for (const kind of ['vine', 'swinger']) {
      const R = await run(`${base}&hitbox&fail=${kind}`);
      await R.until(c => c.st === 'crash' && c.ct >= 0.0, c => (kind === 'vine' ? c.av : c.al) === null || (kind === 'vine' ? c.av : c.al) < 5);
      for (const t of [0.05, 0.16, 0.3, 0.5]) { await R.until(c => c.st === 'crash' && c.ct >= t); await R.shot(`fail_${kind}_${Math.round(t * 100)}`); }
      await R.page.close();
    }
  }
  fs.writeFileSync(path.join(out, 'errors.log'), errors.join('\n'));
  console.log('done, errors:', errors.length);
  await browser.close();
  server.close();
})().catch(e => { console.error(e); process.exit(1); });
