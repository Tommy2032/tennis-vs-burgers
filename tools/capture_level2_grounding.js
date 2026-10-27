'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('./node_modules/puppeteer-core');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ROOT = path.resolve(__dirname, '..', 'dist_html5', 'Tennis vs Burgers');
const SHOTS_DIR = path.resolve(__dirname, 'level2_shots', 'grounding');
const GFX_DIR = path.resolve(__dirname, 'level2_gfx');
fs.mkdirSync(SHOTS_DIR, { recursive: true });
fs.mkdirSync(GFX_DIR, { recursive: true });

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
    if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        return res.end('Not found');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
});

const PORT = 8891;

async function runSession(browser, queryParams, targets, onConsole) {
    const page = await browser.newPage();
    const captured = new Set();
    let captureQueue = Promise.resolve();

    page.on('console', msg => {
        const text = msg.text();
        if (onConsole) onConsole(text);

        // Parse TMPTEST L2 d=X.X s=X.X v=X.X sp=X.XX sw=X st=XXX
        const m = text.match(/TMPTEST L2 d=([\d\.]+)\s+s=([\d\.]+)\s+v=([\d\.]+)\s+sp=([\d\.]+)\s+sw=(\d+)/);
        if (m) {
            const d = parseFloat(m[1]);
            const sw = m[5] === '1';

            for (const t of targets) {
                if (captured.has(t.name)) continue;
                let hit = false;
                if (t.isSwing && sw && d >= (t.minD || 45)) hit = true;
                else if (!t.isSwing && d >= t.d && d <= t.d + (t.tolerance || 4.5)) hit = true;

                if (hit) {
                    captured.add(t.name);
                    captureQueue = captureQueue.then(async () => {
                        try {
                            const canvas = await page.$('#canvas');
                            if (canvas) {
                                const outPath = path.join(SHOTS_DIR, t.name + '.png');
                                await canvas.screenshot({ path: outPath });
                                console.log(`[CAPTURED] ${t.title} at d=${d.toFixed(1)}m -> ${t.name}.png`);
                            }
                        } catch (err) {
                            console.error('Screenshot error for', t.name, err.message);
                        }
                    });
                }
            }
        }
    });

    console.log(`Starting session with ?${queryParams}...`);
    await page.goto(`http://localhost:${PORT}/index.html?${queryParams}`, { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#canvas', { timeout: 15000 });

    const maxWait = 40000;
    const t0 = Date.now();
    while (Date.now() - t0 < maxWait) {
        await new Promise(r => setTimeout(r, 500));
        if (captured.size >= targets.length) break;
    }

    await captureQueue;
    await new Promise(r => setTimeout(r, 1000));
    console.log(`Session finished. Captured ${captured.size} / ${targets.length} targets.`);
    await page.close();
}

async function compositeGrid(browser, items, outputPath) {
    console.log('Compositing grid image...');
    const page = await browser.newPage();

    // Prepare base64 images
    const tiles = [];
    for (const it of items) {
        const file = path.join(SHOTS_DIR, it.name + '.png');
        if (fs.existsSync(file)) {
            const b64 = fs.readFileSync(file).toString('base64');
            tiles.push({ ...it, b64: 'data:image/png;base64,' + b64 });
        } else {
            console.warn('Missing image for composite:', file);
        }
    }

    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { margin: 0; background: #0c1015; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  #canvas { display: block; }
</style>
</head>
<body>
<canvas id="canvas"></canvas>
<script>
  window.renderSheet = async function(tiles) {
    const cols = 4;
    const rows = Math.ceil(tiles.length / cols);
    const cardW = 360;
    const cardH = 500;
    const pad = 16;
    const headerH = 70;
    const W = cols * cardW + (cols + 1) * pad;
    const H = headerH + rows * cardH + (rows + 1) * pad;

    const cv = document.getElementById('canvas');
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext('2d');

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0a0e14');
    bg.addColorStop(1, '#141c26');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Header
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Tennis vs Burgers — Level 2 Obstacle Grounding & Attachment Verification', pad, 36);
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#7a8c9e';
    ctx.fillText('Unified projection (view.project) • Grounded pivots (lift=0) • Realistic contact shadows & overhead supports', pad, 58);

    // Render tiles
    for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];
        const c = i % cols;
        const r = Math.floor(i / cols);
        const x = pad + c * (cardW + pad);
        const y = headerH + pad + r * (cardH + pad);

        // Card bg
        ctx.fillStyle = '#17202c';
        ctx.beginPath();
        ctx.roundRect(x, y, cardW, cardH, 8);
        ctx.fill();
        ctx.strokeStyle = '#273444';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Title bar
        ctx.fillStyle = '#223040';
        ctx.beginPath();
        ctx.roundRect(x, y, cardW, 36, [8, 8, 0, 0]);
        ctx.fill();

        ctx.fillStyle = '#62d26f';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(t.badge || 'GROUNDED', x + 10, y + 23);

        ctx.fillStyle = '#e6edf3';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(t.title, x + 90, y + 23);

        // Image
        const img = new Image();
        await new Promise(res => { img.onload = res; img.src = t.b64; });
        const imgH = cardH - 36 - 36;
        ctx.drawImage(img, x + 6, y + 40, cardW - 12, imgH);

        // Subtitle / note
        ctx.fillStyle = '#8b9baa';
        ctx.font = '11px sans-serif';
        ctx.fillText(t.desc, x + 10, y + cardH - 12);
    }
  };
</script>
</body>
</html>`;

    await page.setContent(html);
    await page.evaluate(async (t) => { await window.renderSheet(t); }, tiles);
    const canvas = await page.$('#canvas');
    await canvas.screenshot({ path: outputPath });
    console.log(`Saved composite grid to ${outputPath}`);
    await page.close();
}

server.listen(PORT, async () => {
    console.log(`Server listening on http://localhost:${PORT}`);
    try {
        const browser = await puppeteer.launch({
            executablePath: CHROME_PATH,
            headless: 'new',
            args: [
                '--use-gl=angle',
                '--use-angle=swiftshader',
                '--enable-webgl',
                '--enable-unsafe-swiftshader',
                '--no-sandbox',
                '--autoplay-policy=no-user-gesture-required'
            ],
            defaultViewport: { width: 540, height: 960, deviceScaleFactor: 1 }
        });

        // SESSION 1: Full Showcase run (captures 11 obstacles, mid-turn, chaser, leap)
        const mainTargets = [
            { name: '1_roll', title: '1. Roll (On Ground)', desc: 'touches ground continuously, lift=0, soft contact shadow', d: 8.5 },
            { name: '2_vine', title: '2. Vine (Overhead Bough)', desc: 'hangs from overhead log spanning side trees, shadow on path', d: 18.5 },
            { name: '3_swinger', title: '3. Swinger (Twin Ropes)', desc: 'horizontal beam between trees, two world ropes, swings near ground', d: 29.0 },
            { name: '4_mid_turn', title: '4. Mid-Turn Swing', desc: 'camera swings 90° at junction, billboards stay aligned to path', isSwing: true, minD: 48 },
            { name: '5_roots', title: '5. Roots (Tunnel Arch)', desc: 'tunnel entrance arch rooted at path sides, lift=0, dark band below', d: 63.0 },
            { name: '6_gap', title: '6. Gap (Bridge Posts & Ropes)', desc: 'bridge deck rims with 4 corner posts and 3D rope railings', d: 73.5 },
            { name: '7_leap_high', title: '7. Leap High (Parabolic Arc)', desc: 'jumps from side bush along world arc, shadow stays grounded', d: 84.5 },
            { name: '8_junction_wall', title: '8. Junction Walls (Dense Trees)', desc: 'dense wall of trees with undergrowth bushes closing all sky gaps', d: 103.0 },
            { name: '9_leap_low', title: '9. Leap Low (Running Burger)', desc: 'runs on ground with contact shadow and kicks dust', d: 120.0 },
            { name: '10_branch', title: '10. Branch (Rooted Trunk)', desc: 'rooted oak at side, 1.0m head clearance, shadow across path', d: 130.5 },
            { name: '11_log', title: '11. Log (Path Grounding)', desc: 'seated on path lift=-0.02, soft contact shadow, dirt/tufts at edges', d: 141.5 },
            { name: '12_chaser', title: '12. Chaser (Stampede & Shadow)', desc: 'burger feet on ground with contact shadow during peeks', d: 135.0 }
        ];

        await runSession(browser, 'l2&bot&seed=1', mainTargets);

        // SESSION 2: Sprint mode (downhill tilt & raised horizon)
        const sprintTargets = [
            { name: '13_sprint', title: '13. Sprint (Tilted Horizon)', desc: 'horizon rises, path tilts down, perspective maintained', d: 15.0 }
        ];
        await runSession(browser, 'l2&bot&sprint&seed=1', sprintTargets);

        // SESSION 3: Debug Ground Grid Overlay
        const debugTargets = [
            { name: '14_debug_ground', title: '14. Debug Overlay (World Grid)', desc: 'red contact crosses at (x,0,z), yellow height lines, path grid', d: 9.0 }
        ];
        await runSession(browser, 'l2&bot&debug&seed=1', debugTargets);

        // All items for final composite grid
        const allItems = [
            ...mainTargets,
            ...sprintTargets,
            ...debugTargets
        ];

        const compositePath = path.join(GFX_DIR, 'grounding.png');
        await compositeGrid(browser, allItems, compositePath);

        await browser.close();
        console.log('All verification captures & compositing COMPLETE!');
    } catch (err) {
        console.error('Fatal error:', err);
    } finally {
        server.close();
        process.exit(0);
    }
});
