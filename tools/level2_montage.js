'use strict';
// Contact sheet of PNG frames with captions (puppeteer canvas).
//   node tools/level2_montage.js <out.png> <cols> <scale> <caption|file> [<caption|file> ...]
// Each argument after scale is "path" or "caption::path"; a "row::title" argument starts a labelled row (full width).
const fs = require('fs');
const path = require('path');
const puppeteer = require(path.resolve(__dirname, 'node_modules', 'puppeteer-core'));

const outPath = path.resolve(process.argv[2]);
const cols = parseInt(process.argv[3], 10);
const scale = parseFloat(process.argv[4]);
const items = process.argv.slice(5).map(a => {
    const i = a.indexOf('::');
    const cap = i >= 0 ? a.slice(0, i) : path.basename(a);
    const file = i >= 0 ? a.slice(i + 2) : a;
    if (cap === 'row') return { row: file };
    return { cap, b64: 'data:image/png;base64,' + fs.readFileSync(path.resolve(file)).toString('base64') };
});

(async () => {
    const browser = await puppeteer.launch({ executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', headless: 'new', args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setContent('<body style="margin:0"><canvas id="c"></canvas></body>');
    await page.evaluate(async (items, cols, scale) => {
        const imgs = await Promise.all(items.map(it => it.b64 ? new Promise(r => { const im = new Image(); im.onload = () => r(im); im.src = it.b64; }) : null));
        const first = imgs.find(Boolean);
        const w = Math.round(first.width * scale), h = Math.round(first.height * scale), pad = 6, cap = 18, rowH = 26;
        // layout: rows of `cols` frames; a "row" item starts a new labelled row
        const cells = []; let y = pad, x = 0, c = 0;
        items.forEach((it, i) => {
            if (it.row) { if (c) { y += h + cap + pad; c = 0; } cells.push({ label: it.row, y }); y += rowH; return; }
            if (c === cols) { y += h + cap + pad; c = 0; }
            cells.push({ img: imgs[i], cap: it.cap, x: pad + c * (w + pad), y }); c++;
        });
        const W = pad + cols * (w + pad), H = y + h + cap + pad;
        const cv = document.getElementById('c'); cv.width = W; cv.height = H;
        const g = cv.getContext('2d'); g.fillStyle = '#10141a'; g.fillRect(0, 0, W, H);
        g.imageSmoothingEnabled = false;
        for (const t of cells) {
            if (t.label) { g.fillStyle = '#e6edf3'; g.font = 'bold 16px sans-serif'; g.fillText(t.label, pad, t.y + 17); continue; }
            g.drawImage(t.img, t.x, t.y, w, h);
            g.fillStyle = '#9fb0c0'; g.font = '12px sans-serif'; g.fillText(t.cap, t.x + 2, t.y + h + 13);
        }
    }, items, cols, scale);
    const el = await page.$('#c');
    await el.screenshot({ path: outPath });
    await browser.close();
    console.log('wrote', outPath);
})().catch(e => { console.error(e); process.exit(1); });
