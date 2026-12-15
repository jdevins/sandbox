// Capture a page at desktop and mobile widths, light and dark.
//
// Setup (once):  npm i -D playwright && npx playwright install chromium
// Usage:         node screenshot.mjs <url> [outDir] [label]
//   e.g.         node screenshot.mjs http://localhost:3000/jobs shots before
//
// Writes <outDir>/<label>-<desktop|mobile>-<light|dark>.png
// Run it with label "before" before you open any code, and "after" when done.

import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Find playwright next to this script, or in the project you run it from.
async function loadPlaywright() {
  try { return await import('playwright'); } catch {}
  try {
    const path = createRequire(join(process.cwd(), 'noop.js')).resolve('playwright');
    return await import(pathToFileURL(path).href);
  } catch {
    console.error('playwright not found. In your app folder: npm i -D playwright && npx playwright install chromium');
    process.exit(1);
  }
}
const pw = await loadPlaywright();
const chromium = pw.chromium ?? pw.default?.chromium;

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
