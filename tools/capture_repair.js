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

        // Wait for game to initialize and fade into Stage 3
        console.log('Waiting 3.5s for repair scene...');
        await new Promise(r => setTimeout(r, 3500));

        // Capture general AFTER screenshot
        const canvas = await page.$('#canvas');
        await canvas.screenshot({ path: path.join(ROOT, 'stage3_after.png') });
        console.log('Saved stage3_after.png');

        // Zoomed crop around car and front-left wheel
        // Canvas is 540x960. The front-left wheel and burger are around x: 20..220, y: 200..440
        await canvas.screenshot({
            path: path.join(ROOT, 'stage3_after_zoom.png'),
            clip: { x: 20, y: 200, width: 220, height: 260 }
        });
        console.log('Saved stage3_after_zoom.png');

        // Now capture 6 distinct animation moments across the 32-frame cycle (cycle is ~1.33s at 24fps)
        // We'll capture at intervals of ~220ms
        const moments = [0, 220, 440, 660, 880, 1100];
        for (let i = 0; i < moments.length; i++) {
            if (i > 0) {
                await new Promise(r => setTimeout(r, moments[i] - moments[i - 1]));
            }
            const filename = `stage3_cycle_moment_${i + 1}.png`;
            await canvas.screenshot({
                path: path.join(ROOT, filename),
                clip: { x: 20, y: 200, width: 220, height: 260 }
            });
            console.log(`Saved ${filename} (t=${moments[i]}ms)`);
        }

        console.log('All captures complete!');
    } finally {
        await browser.close();
    }
}

main().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
