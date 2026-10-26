'use strict';
const path = require('path');
const fs = require('fs');
const puppeteer = require('puppeteer-core');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ROOT = path.resolve(__dirname, '..');

async function main() {
    console.log('Launching browser...');
    const browser = await puppeteer.launch({
        executablePath: CHROME_PATH,
        headless: 'new',
        args: [
            '--use-gl=angle',
            '--use-angle=swiftshader',
            '--enable-webgl',
            '--no-sandbox',
            '--disable-setuid-sandbox'
        ],
        defaultViewport: { width: 540, height: 960 }
    });

    try {
        const page = await browser.newPage();
        page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
        page.on('pageerror', err => console.log('BROWSER ERR:', err.toString()));

        console.log('Navigating to http://localhost:8080/index.html...');
        await page.goto('http://localhost:8080/index.html', { waitUntil: 'networkidle2', timeout: 30000 });

        console.log('Waiting for #canvas...');
        await page.waitForSelector('#canvas', { timeout: 15000 });

        const canvas = await page.$('#canvas');

        // Capture progression across Stage 1:
        // We'll capture 14 frames from t=800ms to t=6000ms
        const times = [
            800, 1200, 1600, 2000, 2400, 2800, 3200, 3600, 4000, 4400, 4800, 5200, 5600, 6000
        ];
        let elapsed = 0;
        for (let i = 0; i < times.length; i++) {
            const dt = times[i] - elapsed;
            await new Promise(r => setTimeout(r, dt));
            elapsed = times[i];
            const filename = `stage1_frame_${String(i + 1).padStart(2, '0')}_${times[i]}ms.png`;
            await canvas.screenshot({ path: path.join(ROOT, filename) });
            console.log(`Saved ${filename}`);
        }

        console.log('All stage 1 captures complete!');
    } finally {
        await browser.close();
    }
}

main().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
