'use strict';
// tools/capture_l1_trail.js: plays Level 1 seeds in the HTML5 build with the TMPTEST autopilot (?auto: the hero follows the
// safest route) and takes a screenshot whenever the chase passes a given distance.
//   node tools/capture_l1_trail.js <bundle dir> <out dir> <seed>:<m>,<m>,... [<seed>:<m>,...]
//   e.g. node tools/capture_l1_trail.js C:/tmp/html5/"Tennis vs Burgers" shots 1:5,14,26,33,42,50,58,72,85 2:30
// Needs a bundle built with the TMPTEST hooks of loader.script / level1_director.script.
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('./node_modules/puppeteer-core');

const ROOT = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3]);
const JOBS = process.argv.slice(4).map(a => { const [s, m] = a.split(':'); return { seed: +s, marks: m.split(',').map(Number) }; });
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.wasm': 'application/wasm', '.json': 'application/json', '.png': 'image/png' };
const server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/') p = '/index.html';
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
});

server.listen(8793, async () => {
    const browser = await puppeteer.launch({
        executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: 'new',
        args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
        defaultViewport: { width: 450, height: 800, deviceScaleFactor: 1 },
    });
    for (const job of JOBS) {
        const page = await browser.newPage();
        const todo = job.marks.slice();
        let maxM = 0, dead = false, log = [];
        page.on('console', async msg => {
            const txt = msg.text();
            if (txt.includes('seed ' + job.seed + ':') || txt.includes('SAFETY NET')) log.push(txt.slice(0, 200));
            if (/hero_down|Devoured|defeat/.test(txt)) dead = true;
            const m = txt.match(/TMPTEST dist (\d+)/);
            if (m) {
                maxM = Math.max(maxM, +m[1]);
                while (todo.length && maxM >= todo[0]) {
                    const mark = todo.shift();
                    await page.screenshot({ path: path.join(OUT, `seed${job.seed}_${String(mark).padStart(3, '0')}m.png`) });
                }
            }
        });
        await page.goto(`http://localhost:8793/index.html?l1&from=trunk&seed=${job.seed}&auto`, { waitUntil: 'load', timeout: 60000 });
        const t0 = Date.now();
        while (Date.now() - t0 < 120000 && !dead && (todo.length || maxM < 100)) await new Promise(r => setTimeout(r, 500));
        console.log(`seed ${job.seed}: reached ${maxM} m, hero_down=${dead}, screenshots left ${todo.length}`);
        log.forEach(l => console.log('  ', l));
        await page.close();
    }
    await browser.close();
    server.close();
    process.exit(0);
});
