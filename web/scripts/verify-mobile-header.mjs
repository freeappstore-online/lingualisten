// Browser regression: run against build+preview, not the development worker.
// PLAYWRIGHT_MODULE may point to an existing Playwright installation.
import assert from 'node:assert/strict';
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE ?? '@playwright/test');
const base = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const routes = ['/', '/authors', '/settings', '/player/classic-andersen-jack-the-dullard-055cacaf?readLanguage=en'];
let checked = 0;
for (const [name, engine] of [['chromium', chromium], ['webkit', webkit]]) {
  const browser = await engine.launch({ headless: true });
  try {
    for (const [width, height] of [[320, 640], [390, 844], [844, 390], [1280, 800]]) {
      for (const huge of [false, true]) {
        const context = await browser.newContext({ viewport: { width, height }, isMobile: width < 1024, hasTouch: width < 1024 });
        await context.addInitScript(() => {
          Object.defineProperty(navigator, 'standalone', { configurable: true, value: true });
          const match = window.matchMedia.bind(window);
          window.matchMedia = query => query === '(display-mode: standalone)' ? { ...match(query), matches: true, addEventListener() {}, removeEventListener() {} } : match(query);
        });
        try {
          const page = await context.newPage();
          for (const route of routes) {
            await page.goto(base + route, { waitUntil: 'networkidle' });
            if (huge) await page.evaluate(() => { document.documentElement.style.fontSize = '175%'; });
            if (route === '/authors') await page.getByRole('button', { name: 'All authors', exact: true }).click();
            await page.evaluate(() => window.scrollTo({ top: 1e8, behavior: 'instant' }));
            const geometry = await page.locator('header').evaluate(header => ({
              top: header.getBoundingClientRect().top,
              height: header.getBoundingClientRect().height,
              position: getComputedStyle(header).position,
              overflow: document.documentElement.scrollWidth > innerWidth,
              targets: [...header.querySelectorAll('button,a')].map(control => ({ width: control.getBoundingClientRect().width, height: control.getBoundingClientRect().height })),
            }));
            const label = `${name} ${width}x${height} ${huge ? 'Huge' : 'normal'} ${route}`;
            assert.equal(geometry.position, 'fixed', label);
            assert.equal(geometry.top, 0, label);
            assert.equal(geometry.height, 49, label);
            assert.equal(geometry.overflow, false, label);
            assert(geometry.targets.every(target => target.width >= (width < 1024 ? 44 : 24) && target.height >= (width < 1024 ? 44 : 24)), label);
            if (route !== '/settings') {
              await page.getByRole('link', { name: 'Settings', exact: true }).click();
              await page.getByRole('button', { name: 'Close settings', exact: true }).click();
              assert.equal(new URL(page.url()).pathname, new URL(base + route).pathname, label);
            }
            checked++;
          }
        } finally { await context.close(); }
      }
    }
  } finally { await browser.close(); }
}
console.log(`${checked} Chromium/WebKit route, viewport and text-size checks passed (standalone emulation; not a physical iPhone install).`);
