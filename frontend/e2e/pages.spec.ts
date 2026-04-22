import { test, expect } from '@playwright/test';

test.describe('Nouvelles pages', () => {
  test('la page autopilot se charge', async ({ page }) => {
    await page.goto('/dashboard/autopilot');
    await expect(page.locator('body')).toBeVisible();
  });

  test('la page changelog se charge', async ({ page }) => {
    await page.goto('/dashboard/changelog');
    await expect(page.locator('body')).toBeVisible();
  });

  test('le changelog contient v1.0.0', async ({ page }) => {
    await page.goto('/dashboard/changelog');
    const content = await page.content();
    expect(content).toContain('v1.0.0');
  });

  test('la sidebar contient le lien changelog', async ({ page }) => {
    await page.goto('/dashboard');
    const sidebar = page.locator('aside');
    await expect(sidebar.locator('a[href="/dashboard/changelog"]')).toBeVisible();
  });

  test('la sidebar contient le lien autopilot', async ({ page }) => {
    await page.goto('/dashboard');
    const sidebar = page.locator('aside');
    await expect(sidebar.locator('a[href="/dashboard/autopilot"]')).toBeVisible();
  });
});
