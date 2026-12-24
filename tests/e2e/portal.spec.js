// Playwright responsive & route smoke tests for AlphaBetaCareers
// Run locally once Playwright is installed:
//   npm install -D @playwright/test && npx playwright install chromium
//   BASE_URL=http://localhost:3000 npx playwright test tests/e2e/portal.spec.js

import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const VIEWPORTS = [
  { name: 'mobile-375', width: 375, height: 812 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'laptop-1024', width: 1024, height: 768 },
  { name: 'desktop-1440', width: 1440, height: 900 },
];

for (const vp of VIEWPORTS) {
  test(`home loads cleanly with no horizontal overflow at ${vp.name}`, async ({ page }) => {
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    await expect(page.getByText(/Today's Featured Alerts/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: /Latest Jobs/i })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(2);
    expect(consoleErrors.filter((e) => !e.includes('WebSocket'))).toEqual([]);
  });
}

test('hash routes for Latest Jobs, Info pages, and Login render', async ({ page }) => {
  await page.goto(`${BASE_URL}/#latest-jobs`);
  await expect(page.locator('#latest-jobs-page, main')).toBeVisible();

  await page.goto(`${BASE_URL}/#about`);
  await expect(page.getByRole('heading', { name: /About AlphaBetaCareers/i })).toBeVisible();

  await page.goto(`${BASE_URL}/#terms`);
  await expect(page.getByRole('heading', { name: /Terms of Use/i })).toBeVisible();

  await page.goto(`${BASE_URL}/#contact`);
  await expect(page.getByRole('heading', { name: /Contact Us/i })).toBeVisible();

  await page.goto(`${BASE_URL}/#404`);
  await expect(page.getByRole('heading', { name: /Page Not Found/i })).toBeVisible();

  await page.goto(`${BASE_URL}/#login`);
  await expect(page.locator('input[type="password"]')).toBeVisible();
});
