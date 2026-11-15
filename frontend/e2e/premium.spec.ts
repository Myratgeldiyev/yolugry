import { expect, test } from '@playwright/test';
import { loginAs } from './helpers';

test('a gift card turns Premium on', async ({ browser }) => {
  const page = await loginAs(browser, 'driver');
  await page.goto('/en/premium');
  await expect(page.getByRole('tab', { name: /Monthly/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.getByRole('tab', { name: /Yearly/ }).click();
  await expect(page.getByText('990.00 TMT')).toBeVisible();

  // Card payments are off in the test server; the page says so.
  await page.getByRole('button', { name: 'Pay with a card' }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'gift card' }),
  ).toBeVisible();

  await page.getByRole('link', { name: 'I have a gift card' }).click();
  await page.getByRole('button', { name: 'YOLUGRY-DEMO' }).click();
  await page.getByRole('button', { name: 'Activate' }).click();
  await expect(page).toHaveURL(/\/en\/premium$/);
  // The toast says it once; the banner keeps saying it after a reload.
  await page.reload();
  await expect(
    page.getByRole('status').filter({ hasText: 'Premium is active until' }),
  ).toBeVisible();

  await page.goto('/en/user/profile');
  await expect(
    page.getByText('Premium', { exact: true }).first(),
  ).toBeVisible();
  await page.context().close();
});
