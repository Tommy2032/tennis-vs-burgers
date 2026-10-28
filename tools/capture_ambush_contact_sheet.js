'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('./node_modules/puppeteer-core');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ROOT = path.resolve(__dirname, '..', 'dist_html5', 'Tennis vs Burgers');
const OUT_DIR = path.resolve(__dirname, 'ambush_shots');
const SHEET_PATH = path.resolve(__dirname, 'ambush_contact_sheet.png');
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.wasm': 'application/wasm',
    '.json': 'application/json',
    '.png': 'image/png'
};

const server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/') p = '/index.html';
    const filePath = path.join(ROOT, p);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        return res.end('Not found');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
});

const PORT = 8899;

async function run() {
    await new Promise(r => server.listen(PORT, r));
    console.log(`Server listening on port ${PORT}`);

    const browser = await puppeteer.launch({
        executablePath: CHROME_PATH,
        headless: 'new',
        args: ['--use-angle=d3d11', '--enable-webgl', '--ignore-gpu-blocklist', '--no-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 540, height: 960, deviceScaleFactor: 1 });

    const shots = {};
    let captureQueue = Promise.resolve();

    const targets = [
        { id: '1_hover_far', title: 'Hoverboard: Far (Swoop & Hint Arrow)', check: (d, hst) => d >= 77.0 && d <= 82.0 },
        { id: '2_hover_near', title: 'Hoverboard: Near (Head-Height Gap & Light Pool)', check: (d, hst) => d >= 86.0 && d <= 88.5 },
        { id: '3_hover_slide', title: 'Hoverboard: Hero Sliding Underneath', check: (d, hst) => d >= 88.5 && d <= 91.5 && hst === 'slide' },
        { id: '4_tumble_far', title: 'Tumbler: Far (Burst & Hint Arrow)', check: (d, hst) => d >= 113.0 && d <= 118.0 },
        { id: '5_tumble_near', title: 'Tumbler: Near (Somersault & Dust)', check: (d, hst) => d >= 122.0 && d <= 124.5 },
        { id: '6_tumble_jump', title: 'Tumbler: Hero Jumping Cleanly Over', check: (d, hst) => d >= 124.8 && d <= 127.5 && hst === 'jump' },
    ];

    // Fallback if exact frame timing on bot didn't sample at that 0.5m tick:
    let bestSlide = null, bestJump = null;

    page.on('console', msg => {
        const text = msg.text();
        const m = text.match(/TMPTEST L2 d=([\d\.]+)\s+s=([\d\.]+)\s+v=([\d\.]+)\s+sp=([\d\.]+)\s+sw=(\d+)\s+st=(\w+)\s+hst=(\w+)/);
        if (m) {
            const d = parseFloat(m[1]);
            const st = m[6];
            const hst = m[7];

            for (const t of targets) {
                if (!shots[t.id] && t.check(d, hst)) {
                    shots[t.id] = { path: path.join(OUT_DIR, t.id + '.png'), title: t.title, d, hst };
                    captureQueue = captureQueue.then(async () => {
                        const canvas = await page.$('#canvas');
                        if (canvas) {
                            await canvas.screenshot({ path: shots[t.id].path });
                            console.log(`[CAPTURED] ${t.title} at d=${d.toFixed(1)}m (hst=${hst})`);
                        }
                    });
                }
            }

            if (d >= 89.0 && d <= 91.0 && !shots['3_hover_slide']) {
                bestSlide = { d, hst };
            }
            if (d >= 125.0 && d <= 127.0 && !shots['6_tumble_jump']) {
                bestJump = { d, hst };
            }
        }
    });

    console.log('Navigating to game...');
    await page.goto(`http://localhost:${PORT}/index.html?l2&bot&seed=1`, { waitUntil: 'load' });

    const startT = Date.now();
    while (Date.now() - startT < 45000) {
        if (Object.keys(shots).length >= 6) {
            console.log('All 6 shots captured during normal run!');
            break;
        }
        await new Promise(r => setTimeout(r, 200));
    }
    await captureQueue;

    // If slide or jump were not caught by the interval, use dedicated frozen capture
    if (!shots['3_hover_slide']) {
        console.log('Capturing frozen hover_slide...');
        const pSlide = await browser.newPage();
        await pSlide.setViewport({ width: 540, height: 960, deviceScaleFactor: 1 });
        await pSlide.goto(`http://localhost:${PORT}/index.html?l2&bot&freeze=hover_slide&seed=1`, { waitUntil: 'load' });
        await pSlide.waitForFunction(() => window.__frozen === 1, { timeout: 30000 });
        const canvas = await pSlide.$('#canvas');
        const p = path.join(OUT_DIR, '3_hover_slide.png');
        await canvas.screenshot({ path: p });
        shots['3_hover_slide'] = { path: p, title: 'Hoverboard: Hero Sliding Underneath' };
        console.log('[CAPTURED] Hoverboard: Hero Sliding Underneath (frozen)');
        await pSlide.close();
    }

    if (!shots['6_tumble_jump']) {
        console.log('Capturing frozen tumble_jump...');
        const pJump = await browser.newPage();
        await pJump.setViewport({ width: 540, height: 960, deviceScaleFactor: 1 });
        await pJump.goto(`http://localhost:${PORT}/index.html?l2&bot&freeze=tumble_jump&seed=1`, { waitUntil: 'load' });
        await pJump.waitForFunction(() => window.__frozen === 1, { timeout: 30000 });
        const canvas = await pJump.$('#canvas');
        const p = path.join(OUT_DIR, '6_tumble_jump.png');
        await canvas.screenshot({ path: p });
        shots['6_tumble_jump'] = { path: p, title: 'Tumbler: Hero Jumping Cleanly Over' };
        console.log('[CAPTURED] Tumbler: Hero Jumping Cleanly Over (frozen)');
        await pJump.close();
    }

    await browser.close();
    server.close();

    // Now composite the 6 frames into tools/ambush_contact_sheet.png
    console.log('Creating contact sheet...');
    const compBrowser = await puppeteer.launch({
        executablePath: CHROME_PATH,
        headless: 'new',
        args: ['--no-sandbox']
    });
    const cPage = await compBrowser.newPage();
    await cPage.setContent('<body style="margin:0; background:#0f141c;"><canvas id="cs"></canvas></body>');

    const orderedTargets = [
        { id: '1_hover_far', title: 'Hoverboard: Far (Hint & Swoop)' },
        { id: '2_hover_near', title: 'Hoverboard: Near (Head-Height Gap & Light Pool)' },
        { id: '3_hover_slide', title: 'Hoverboard: Hero Sliding Under' },
        { id: '4_tumble_far', title: 'Tumbler: Far (Curled Burst & Hint Arrow)' },
        { id: '5_tumble_near', title: 'Tumbler: Near (Somersault Roll & Dust)' },
        { id: '6_tumble_jump', title: 'Tumbler: Hero Jumping Over' },
    ];

    const items = orderedTargets.map(t => {
        const file = path.join(OUT_DIR, t.id + '.png');
        const b64 = 'data:image/png;base64,' + fs.readFileSync(file).toString('base64');
        return { cap: t.title, b64 };
    });

    await cPage.evaluate(async (items, SHEET_PATH) => {
        const imgs = await Promise.all(items.map(it => new Promise(r => {
            const im = new Image();
            im.onload = () => r(im);
            im.src = it.b64;
        })));

        const cols = 3, rows = 2;
        const w = 360, h = 640; // scaled down from 540x960
        const pad = 16, capH = 34, titleH = 46;
        const W = pad + cols * (w + pad);
        const H = titleH + pad + rows * (h + capH + pad);

        const cv = document.getElementById('cs');
        cv.width = W;
        cv.height = H;
        const g = cv.getContext('2d');

        // Background
        g.fillStyle = '#111722';
        g.fillRect(0, 0, W, H);

        // Header Title
        g.fillStyle = '#f4f6fa';
        g.font = 'bold 22px sans-serif';
        g.fillText('LEVEL 2 AMBUSH OBSTACLES: READABILITY & ANIMATION', pad, 32);

        g.fillStyle = '#7a8ba3';
        g.font = '13px sans-serif';
        g.fillText('Row 1: Hoverboard Burger (Slide Under) | Row 2: Tumbling Somersault Burger (Jump Over)', pad + 650, 32);

        // Grid cells
        items.forEach((it, idx) => {
            const r = Math.floor(idx / cols);
            const c = idx % cols;
            const x = pad + c * (w + pad);
            const y = titleH + pad + r * (h + capH + pad);

            // Frame border / shadow
            g.fillStyle = '#1c2433';
            g.fillRect(x - 2, y - 2, w + 4, h + capH + 4);

            // Screenshot
            g.drawImage(imgs[idx], x, y, w, h);

            // Caption background
            g.fillStyle = '#141c28';
            g.fillRect(x, y + h, w, capH);

            // Caption text
            g.fillStyle = '#e2e8f0';
            g.font = 'bold 13px sans-serif';
            g.fillText(it.cap, x + 8, y + h + 22);
        });
    }, items, SHEET_PATH);

    const canvasEl = await cPage.$('#cs');
    await canvasEl.screenshot({ path: SHEET_PATH });
    await compBrowser.close();
    console.log('Contact sheet saved to:', SHEET_PATH);
}

run().catch(err => {
    console.error('Run error:', err);
    process.exit(1);
});
