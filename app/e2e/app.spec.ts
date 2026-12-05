import { expect, test } from '@playwright/test';

test('sin sesión, la app abre el inicio de sesión', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator('h1')).toContainText('GastoSnap');
});
