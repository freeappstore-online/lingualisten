// Compact header regression, including a reserved desktop scrollbar on a 320px viewport.
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? '@playwright/test');
const browser = await chromium.launch({ headless: true,
  ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
const base = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const results = [];
try {
  for (const width of [320, 390, 1280]) {
    for (const huge of [false, true]) {
      const page = await browser.newPage({ viewport: { width, height: 720 } });
      try {
       for (const route of ['/', '/authors/Robert%20Frost']) {
        await page.goto(base + route);
        await page.locator('header nav[aria-label="Main"] a').first().waitFor();
        await page.addStyleTag({ content: 'html { scrollbar-gutter: stable !important; overflow-y: scroll !important; }' });
        if (huge) await page.evaluate(() => { document.documentElement.style.fontSize = '175%'; });
        const geometry = await page.locator('header').evaluate(header => ({
          client: document.documentElement.clientWidth,
          height: header.getBoundingClientRect().height,
          headerWidth: header.getBoundingClientRect().width,
          overflow: document.documentElement.scrollWidth > innerWidth,
          controls: [...header.querySelectorAll('nav a, [data-fas-header-actions] button, a[href^="/settings"]')]
            .map(control => ({ label: control.getAttribute('aria-label'), ...control.getBoundingClientRect().toJSON() })),
        }));
        const label = `${width}px ${huge ? 'Huge' : 'normal'} ${route}`;
        assert.equal(geometry.controls.length, 6, label);
        assert(geometry.controls.every(c => c.width >= 44 && c.height === 44), label);
        assert(geometry.controls.every(c => Math.abs(c.y - geometry.controls[0].y) < 1), label);
        assert(geometry.controls.every(c => c.x >= 0 && c.right <= geometry.headerWidth), label);
        assert.equal(geometry.height, 49, label);
        assert.equal(geometry.overflow, false, label);
        assert.equal(await page.getByRole('button', { name: 'Menu', exact: true }).count(), 0, label);
        // A wrapped fixed header previously covered this control despite its reserved offset.
        if (route === '/') {
          await page.getByRole('button', { name: /^Filters/ }).click({ timeout: 5000 });
          await page.getByRole('button', { name: 'Close filters', exact: true }).waitFor();
        } else {
          await page.locator('section[aria-labelledby="author-works"] li button').first().click();
          await page.locator('header [data-reader-title]').waitFor();
          await page.getByRole('button', { name: 'Back to library', exact: true }).click();
          await page.getByRole('link', { name: 'Back to authors', exact: true }).click();
          await page.locator('#author-search').fill('Aesop');
          assert.equal(new URL(page.url()).pathname, '/authors', label);
        }
        results.push({ width, huge, route, ...geometry });
       }
      } finally { await page.close(); }
    }
  }
  console.log(JSON.stringify(results));
} finally { await browser.close(); }
