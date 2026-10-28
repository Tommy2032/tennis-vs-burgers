'use strict';
// Frames of Level 2 around the exit of the hollow-tree tunnel(s), for tools/level2_gfx/tunnel_exit_fix.png.
//   node tools/capture_level2_tunnel_exit.js <bundle dir> <out dir> [query] [tunnels] [offsets_s: "0:0.25:3.5"|"0,0.5,1"]
// Starts the page with ?l2&bot&seed=N (the bot runs the level) on a virtual clock (1/60 s per stepped frame, so frames land
// on exact game times). It expects the game to print "L2TUNNEL enter|exit" lines at the ends of a tunnel (a temporary hook in level2_director, not kept in the repo);
// after the k-th exit a canvas screenshot is taken at every offset and written to <out>/t<k>_<offset>s.png.
// Needs a debug bundle: java -cp <defold jar> com.dynamo.bob.Bob --platform wasm-web --variant debug resolve build bundle ...
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require(path.resolve(__dirname, 'node_modules', 'puppeteer-core'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const dist = path.resolve(process.argv[2]);
const out = path.resolve(process.argv[3]);
const query = process.argv[4] || 'l2&bot&seed=1';
const tunnels = parseInt(process.argv[5] || '1', 10);
const offs = (() => {
    const o = process.argv[6] || '0:0.25:3.5';
    if (o.includes(':')) { const [a, st, e] = o.split(':').map(Number); const r = []; for (let x = a; x <= e + 1e-9; x += st) r.push(Math.round(x * 1000) / 1000); return r; }
    return o.split(',').map(Number);
})();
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

(async () => {
    await new Promise(r => server.listen(0, r));
    const port = server.address().port;
    const browser = await puppeteer.launch({
        executablePath: CHROME_PATH, headless: 'new',
        args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'],
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 540, height: 960 });
    // virtual clock: the page only advances when we step it, 1/60 s per frame, so frames land on exact game times
    await page.evaluateOnNewDocument(() => {
        window.__vt = 1000; window.__cb = null;
        performance.now = () => window.__vt;
        Date.now = () => 1.7e12 + window.__vt;
        window.requestAnimationFrame = cb => { window.__cb = cb; return 1; };
        window.cancelAnimationFrame = () => { window.__cb = null; };
        window.__step = n => { for (let i = 0; i < n; i++) { const cb = window.__cb; if (!cb) return i; window.__cb = null; window.__vt += 1000 / 60; cb(window.__vt); } return n; };
    });
    const RESTART = /restart/.test(query);
    let d = 0, v = 0, state = '', errors = [], lines = [], exits = 0, enters = 0, restarts = 0;
    page.on('console', msg => {
        const t = msg.text();
        const m = t.match(/TMPTEST L2 d=([\d.]+)\s+s=([\d.]+)\s+v=([\d.]+).*st=(\w+)/);
        if (m) { d = parseFloat(m[1]); v = parseFloat(m[3]); if (m[4] !== state) console.log('state ' + m[4] + ' d=' + d); state = m[4]; return; }
        if (/L2TUNNEL|L2RESTART/.test(t)) console.log(t);
        if (/L2TUNNEL exit/.test(t)) exits++;
        if (/L2RESTART/.test(t)) restarts++;
        if (/L2TUNNEL enter/.test(t)) enters++;
        if (/ERROR|WARNING:/.test(t)) errors.push(t);
        lines.push(t);
    });
    await page.goto(`http://localhost:${port}/index.html?${query}`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForSelector('#canvas', { timeout: 30000 });
    const step = n => page.evaluate(n => window.__step(n), n);
    const vt = () => page.evaluate(() => window.__vt);
    const t0 = Date.now();
    while (state !== 'run' && Date.now() - t0 < 120000) { await step(5); await new Promise(r => setTimeout(r, 30)); }
    const meta = [];
    if (RESTART) {
        // the run dies inside tunnel 1 and restarts: the first frames of the new run must have no darkness / strips left
        while (restarts < 1 && Date.now() - t0 < 600000) await step(20);
        const v0 = await vt();
        for (const o of [0.5, 1.5]) {
            while ((await vt()) < v0 + o * 1000) await step(1);
            await new Promise(r => setTimeout(r, 50));
            await (await page.$('#canvas')).screenshot({ path: path.join(out, `restart_${o.toFixed(2)}s.png`) });
            meta.push({ restart: o, d, state });
        }
        exits = 0; enters = 0;
    }
    for (let k = 1; k <= tunnels; k++) {
        while (enters < k && (state === 'run' || RESTART) && Date.now() - t0 < 600000) await step(20);
        let dEnter = d;
        while (exits < k && (state === 'run' || RESTART) && Date.now() - t0 < 600000) { if (d < dEnter + 14) await step(20); else await step(1); }
        if (exits < k) { console.log('run ended before tunnel ' + k + ' exit, state=' + state + ' d=' + d); break; }
        const vExit = await vt();
        for (const o of offs) {
            const target = vExit + o * 1000;
            while ((await vt()) < target - 1e-6 && state === 'run') await step(1);
            await new Promise(r => setTimeout(r, 50));
            const canvas = await page.$('#canvas');
            const name = `t${k}_${o.toFixed(2)}s.png`;
            await canvas.screenshot({ path: path.join(out, name) });
            meta.push({ tunnel: k, offset: o, file: name, d, state });
        }
    }
    const marks = [];
    fs.writeFileSync(path.join(out, 'frames.json'), JSON.stringify({ query, meta, marks, errors }, null, 1));
    fs.writeFileSync(path.join(out, 'console.log'), lines.join('\n'));
    console.log('frames', meta.length, 'last d', d, 'errors', errors.length);
    await browser.close();
    server.close();
})().catch(e => { console.error(e); process.exit(1); });
