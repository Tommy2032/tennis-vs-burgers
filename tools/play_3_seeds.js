'use strict';
// tools/play_3_seeds.js: plays 3 seeds (1, 2, 25) through the Level 1 escape run
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('./node_modules/puppeteer-core');

const ROOT = path.resolve(__dirname, '..', 'dist_html5', 'Tennis vs Burgers');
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

const PORT = 8791;

async function playSeed(browser, seed) {
    console.log(`\n=== PLAYING SEED ${seed} ===`);
    const page = await browser.newPage();
    let maxDist = 0;
    let finished = false;
    let died = false;
    let hazardCount = 0;

    page.on('console', msg => {
        const txt = msg.text();
        if (txt.includes('seed ' + seed + ':')) {
            console.log('[game]', txt.slice(0, 160));
        }
        if (txt.includes('TMPTEST dist')) {
            const m = txt.match(/TMPTEST dist (\d+)/);
            if (m) maxDist = Math.max(maxDist, parseInt(m[1], 10));
        }
        if (txt.includes('boarding') || txt.includes('sedan') || txt.includes('board_enter')) {
            finished = true;
        }
        if (txt.includes('hero_down') || txt.includes('defeat') || txt.includes('Devoured')) {
            died = true;
        }
    });

    const url = `http://localhost:${PORT}/index.html?l1&from=trunk&seed=${seed}&auto`;
    await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#canvas', { timeout: 15000 });

    // Wait until chase finishes or runs 100 m (~26-30s)
    const t0 = Date.now();
    while ((Date.now() - t0) < 32000) {
        await new Promise(r => setTimeout(r, 500));
        if (maxDist >= 4000 || finished) break;
    }

    console.log(`Seed ${seed} result: max dist ${maxDist} px (${(maxDist / 40).toFixed(1)} m), finished=${finished || maxDist >= 3500}, died=${died}`);
    await page.close();
    return { seed, maxDist, ok: !died && maxDist > 2500 };
}

server.listen(PORT, async () => {
    try {
        const browser = await puppeteer.launch({
            executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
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

        const r1 = await playSeed(browser, 1);
        const r2 = await playSeed(browser, 2);
        const r25 = await playSeed(browser, 25);

        console.log('\n=== PLAYTHROUGH SUMMARY ===');
        console.log(`Seed 1:  ${r1.ok ? 'PASS' : 'FAIL'} (dist ${(r1.maxDist / 40).toFixed(1)} m)`);
        console.log(`Seed 2:  ${r2.ok ? 'PASS' : 'FAIL'} (dist ${(r2.maxDist / 40).toFixed(1)} m)`);
        console.log(`Seed 25: ${r25.ok ? 'PASS' : 'FAIL'} (dist ${(r25.maxDist / 40).toFixed(1)} m)`);

        await browser.close();
    } catch (err) {
        console.error('Playthrough error:', err);
    } finally {
        server.close();
        process.exit(0);
    }
});
