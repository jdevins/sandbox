// Capture a page at desktop and mobile widths, light and dark.
//
// Setup (once):  npm i -D playwright && npx playwright install chromium
// Usage:         node screenshot.mjs <url> [outDir] [label]
//   e.g.         node screenshot.mjs http://localhost:3000/jobs shots before
//
// Writes <outDir>/<label>-<desktop|mobile>-<light|dark>.png
// Run it with label "before" before you open any code, and "after" when done.

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const [url, outDir = 'ui-shots', label = 'shot'] = process.argv.slice(2);
if (!url) {
  console.error('Usage: node screenshot.mjs <url> [outDir] [label]');
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
for (const [name, width] of [['desktop', 1440], ['mobile', 390]]) {
  for (const scheme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: scheme });
    await page.goto(url, { waitUntil: 'networkidle' });
    const path = `${outDir}/${label}-${name}-${scheme}.png`;
    await page.screenshot({ path, fullPage: true });
    console.log(path);
    await page.close();
  }
}
await browser.close();
