import { expect, test } from '@playwright/test';
import { API } from './helpers';

test.describe('guest', () => {
  test('home page, language switch and a translated page title', async ({
    page,
  }) => {
    await page.goto('/en');
    await expect(
      page.getByRole('heading', {
        name: 'Trips with companions in Turkmenistan',
      }),
    ).toBeVisible();
    await expect(page).toHaveTitle(/Yolugry/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.goto('/ru');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    await expect(
      page.getByRole('heading', {
        name: 'Поездки с попутчиками в Туркменистане',
      }),
    ).toBeVisible();
    // One page, one main heading.
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  });

  test('search lists trips and opens one', async ({ page, request }) => {
    const cities = await (await request.get(`${API}/cities`)).json();
    const list = Array.isArray(cities) ? cities : cities.results;
    const id = (name: string) =>
      list.find((c: { name: string }) => c.name === name).id;
    // "Tomorrow" in Ashgabat, as the seed counts it (the API's TIME_ZONE),
    // not on this machine: the two differ around midnight.
    const date = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ashgabat',
    }).format(new Date(Date.now() + 24 * 3600 * 1000));

    await page.goto(
      `/en/search/trips?fn=Ashgabat&from_cityId=${id('Ashgabat')}&tn=Mary&to_cityId=${id('Mary')}&db=${date}&seats=1`,
    );
    // The demo seed always has an Ashgabat → Mary trip tomorrow at 09:00.
    const card = page.getByRole('link', { name: /Merdan/ }).first();
    await expect(card).toBeVisible();
    await card.click();
    await expect(page).toHaveURL(/\/en\/trip\/\d+/);
    await expect(
      page.getByRole('heading', { name: 'Driver', exact: true }),
    ).toBeVisible();
  });

  test('private pages ask a guest to log in', async ({ page }) => {
    await page.goto('/en/messages');
    await expect(page).toHaveURL(/\/en\/register/);
  });

  test('unknown pages show a translated 404', async ({ page }) => {
    await page.goto('/ru/no-such-page');
    await expect(
      page.getByRole('heading', { name: 'Страница не найдена' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'На главную' })).toBeVisible();
  });
});
