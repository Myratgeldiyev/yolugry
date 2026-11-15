import { APIRequestContext, Browser, expect, Page } from '@playwright/test';

export const API = 'http://localhost:8000/api/v1';

export type Role = 'driver' | 'passenger';

/** Log in through the UI with the one-click demo button. */
export const loginAs = async (browser: Browser, role: Role): Promise<Page> => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto('/en/register');
  await page
    .getByRole('button', {
      name: role === 'driver' ? 'Demo driver' : 'Demo passenger',
    })
    .click();
  await page.waitForURL('**/en');
  await expect(
    page.getByRole('link', { name: 'Profile' }).first(),
  ).toBeVisible();
  return page;
};

/** An API token for setup steps that are not what the test is about. */
export const apiToken = async (request: APIRequestContext, role: Role) => {
  const res = await request.post(`${API}/auth/demo`, { data: { role } });
  expect(res.ok()).toBeTruthy();
  return (await res.json()).access as string;
};

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

/**
 * A planned trip of the demo driver that needs approval and that the demo
 * passenger has not booked yet.
 */
export const bookableTrip = async (request: APIRequestContext) => {
  const driver = await apiToken(request, 'driver');
  const passenger = await apiToken(request, 'passenger');
  const trips = await (
    await request.get(`${API}/driver-trips`, { headers: bearer(driver) })
  ).json();
  for (const trip of trips) {
    if (trip.instant_booking || trip.status !== 'active') continue;
    const detail = await (
      await request.get(`${API}/trips/${trip.id}`, {
        headers: bearer(passenger),
      })
    ).json();
    if (!detail.my_booking && detail.free_seats > 0) return detail;
  }
  throw new Error('the demo seed has no bookable trip for the demo passenger');
};
