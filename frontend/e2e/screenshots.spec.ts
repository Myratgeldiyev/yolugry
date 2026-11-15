import { Page, test } from '@playwright/test';
import { API, apiToken, bearer, loginAs } from './helpers';

// Full-page screenshots of the main pages at phone, tablet and desktop width,
// for visual regression checks and the README. Off unless SCREENSHOTS_DIR is
// set: SCREENSHOTS_DIR=../docs/screenshots npm run e2e -- screenshots
const dir = process.env.SCREENSHOTS_DIR;
test.skip(!dir, 'set SCREENSHOTS_DIR to take screenshots');

const WIDTHS = { phone: 375, tablet: 768, desktop: 1440 };

const shoot = async (page: Page, name: string) => {
  for (const [label, width] of Object.entries(WIDTHS)) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForLoadState('networkidle');
    await page.screenshot({
      path: `${dir}/${name}-${label}.png`,
      fullPage: true,
      animations: 'disabled',
    });
  }
};

test('guest pages', async ({ page, request }) => {
  const cities = await (await request.get(`${API}/cities`)).json();
  const list = Array.isArray(cities) ? cities : cities.results;
  const id = (name: string) =>
    list.find((c: { name: string }) => c.name === name).id;
  const date = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ashgabat',
  }).format(new Date(Date.now() + 24 * 3600 * 1000));
  const token = await apiToken(request, 'driver');
  const [trip] = await (
    await request.get(`${API}/driver-trips`, { headers: bearer(token) })
  ).json();

  const pages: [string, string][] = [
    ['home', '/en'],
    [
      'search',
      `/en/search/trips?fn=Ashgabat&from_cityId=${id('Ashgabat')}&tn=Mary&to_cityId=${id('Mary')}&db=${date}&seats=1`,
    ],
    ['trip', `/en/trip/${trip.id}`],
    ['login', '/en/register'],
    ['premium', '/en/premium'],
    ['about-drivers', '/en/about-drivers'],
  ];
  for (const [name, url] of pages) {
    await page.goto(url);
    await shoot(page, name);
  }
});

test('signed-in pages', async ({ browser }) => {
  const passenger = await loginAs(browser, 'passenger');
  for (const [name, url] of [
    ['profile', '/en/user/profile'],
    ['messages', '/en/messages'],
    ['notifications', '/en/user/notifications'],
  ]) {
    await passenger.goto(url);
    await shoot(passenger, name);
  }
  const driver = await loginAs(browser, 'driver');
  await driver.goto('/en/user/trips');
  await shoot(driver, 'driver-trips');
});
