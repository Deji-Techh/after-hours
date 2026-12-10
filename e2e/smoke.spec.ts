import { expect, test } from '@playwright/test';

test('radar renders', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Radar' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Radar/ })).toBeVisible();
  await expect(page.getByText('Session', { exact: true })).toBeVisible();
});

test('loading state is reachable from the dev override', async ({ page }) => {
  await page.goto('/#/?caide_state=loading');
  await expect(page.getByRole('heading', { name: 'Radar' })).toBeVisible();
  await expect(page.getByText('Scanned')).toBeVisible();
});
