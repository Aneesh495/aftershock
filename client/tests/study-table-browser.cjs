const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { createRequire } = require('node:module');

const { chromium } = createRequire(path.resolve(
  process.env.PLAYWRIGHT_ROOT || __dirname, 'package.json'
))('playwright');
const root = path.resolve(process.argv[2] || path.join(__dirname, '../dist'));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

async function check() {
  const server = http.createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://127.0.0.1').pathname;
    const file = path.resolve(root, pathname === '/' ? 'index.html' : '.' + pathname);
    if (!file.startsWith(root + path.sep)) return response.writeHead(404).end();
    try {
      response.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
      response.end(await fs.readFile(file));
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
    for (const width of [390, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 820 } });
      await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(origin + '/?view=studies&study=S10');
      const table = page.locator('article.study-detail table').first();
      await table.waitFor({ state: 'visible', timeout: 12000 });
      const headers = await table.locator('th').allTextContents();
      assert.equal(headers[0], 'complete respondents');
      assert.deepEqual(headers.slice(10), ['lower', 'upper'], 'published S10 confidence bounds');
      if (width === 390) {
        const scroller = table.locator('..');
        assert(await scroller.evaluate(element => element.scrollWidth > element.clientWidth), 'table should scroll on a phone');
      }
      await page.locator('[data-study="S06"]').click();
      await page.locator('article.study-detail .eyebrow').filter({ hasText: 'S06' }).waitFor({ timeout: 12000 });
      await page.locator('[data-study="S10"]').click();
      await page.locator('article.study-detail .eyebrow').filter({ hasText: 'S10' }).waitFor({ timeout: 12000 });
      assert.deepEqual(errors, []);
      await page.close();
      console.log(`S10 study table and navigation verified at ${width}px`);
    }
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
}

check().catch(error => { console.error(error); process.exitCode = 1; });
