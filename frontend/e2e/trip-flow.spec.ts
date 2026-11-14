import { expect, Page, test } from '@playwright/test';
import { API, apiToken, bearer, bookableTrip, loginAs } from './helpers';

// The product's main story: request a seat → driver accepts → chat → the
// trip finishes → both sides review each other.
test.describe.configure({ mode: 'serial' });

let passenger: Page;
let driver: Page;
let trip: {
  id: number;
  from_city: { name: string };
  to_city: { name: string };
};

test.beforeAll(async ({ browser, request }) => {
  trip = await bookableTrip(request);
  passenger = await loginAs(browser, 'passenger');
  driver = await loginAs(browser, 'driver');
});

test.afterAll(async () => {
  await passenger?.context().close();
  await driver?.context().close();
});

test('passenger requests a seat', async () => {
  await passenger.goto(`/en/trip/${trip.id}`);
  await passenger.getByRole('button', { name: 'Book a seat' }).click();
  const dialog = passenger.getByRole('dialog');
  await dialog.getByRole('button', { name: 'More passengers' }).click();
  await dialog.getByRole('button', { name: 'Fewer passengers' }).click();
  await dialog.getByRole('button', { name: 'Next' }).click();
  await dialog.getByRole('button', { name: 'Send' }).click();
  await expect(
    passenger.getByText('Request sent. The driver will answer soon.'),
  ).toBeVisible();
  await expect(
    passenger.getByRole('button', { name: 'Book a seat' }),
  ).toBeHidden();
});

test('driver sees the request live and accepts it', async () => {
  await driver.goto('/en/user/notifications');
  const route = `${trip.from_city.name} → ${trip.to_city.name}`;
  const item = driver
    .getByRole('listitem')
    .filter({ hasText: `Jeren asks to join your trip ${route}` })
    .first();
  await expect(item).toBeVisible();
  await item.getByRole('button', { name: 'Accept' }).click();
  await expect(driver.getByText('Request accepted')).toBeVisible();
  await expect(item.getByRole('button', { name: 'Accept' })).toBeHidden();

  // The passenger is told without reloading: the bell shows a new notification.
  await expect(
    passenger
      .getByRole('link', { name: 'Notifications' })
      .first()
      .locator('span'),
  ).toBeVisible();
});

test('they chat in real time', async () => {
  await passenger.reload();
  await passenger.getByRole('button', { name: 'Message the driver' }).click();
  await expect(passenger).toHaveURL(/\/en\/messages\/\d+/);
  const chatUrl = new URL(passenger.url()).pathname;

  const text = `Hello from e2e ${Date.now()}`;
  await passenger.getByRole('textbox', { name: 'Write a message' }).fill(text);
  await passenger.keyboard.press('Enter');
  await expect(passenger.getByRole('log').getByText(text)).toBeVisible();

  // The driver finds the chat in the list with an unread mark, opens it…
  await driver.goto('/en/messages');
  await driver.getByRole('link', { name: new RegExp(text) }).click();
  await expect(driver).toHaveURL(new RegExp(`${chatUrl}$`));
  await expect(driver.getByRole('log').getByText(text)).toBeVisible();

  // …and answers; the passenger sees it arrive and the read receipt.
  const reply = 'See you at the station';
  await driver.getByRole('textbox', { name: 'Write a message' }).fill(reply);
  await driver.keyboard.press('Enter');
  await expect(passenger.getByRole('log').getByText(reply)).toBeVisible();
  await expect(passenger.getByLabel('Read').last()).toBeVisible();
});

test('after the trip the passenger leaves a review', async ({ request }) => {
  // Driving the trip is not what this test is about: finish it over the API.
  const token = await apiToken(request, 'driver');
  for (const status of ['continue', 'completed']) {
    const res = await request.post(`${API}/driver-trips/${trip.id}/status`, {
      headers: bearer(token),
      data: { status },
    });
    expect(res.ok(), await res.text()).toBeTruthy();
  }

  await passenger.goto('/en/user/notifications');
  const finished = passenger
    .getByRole('listitem')
    .filter({ hasText: 'is finished. Leave a review for the driver.' })
    .first();
  await finished.getByRole('link', { name: 'Leave a review' }).click();
  await expect(passenger).toHaveURL(new RegExp(`tripId=${trip.id}`));

  const send = passenger.getByRole('button', { name: 'Send' });
  await expect(send).toBeDisabled();
  await passenger.getByRole('button', { name: '4 stars' }).click();
  const comment = `Great trip ${Date.now()}`;
  await passenger.getByRole('textbox').fill(comment);
  await send.click();
  await expect(
    passenger.getByText('Thank you! Your review is sent.'),
  ).toBeVisible();

  await driver.goto('/en/user/profile');
  await expect(driver.getByText(comment)).toBeVisible();
});

test('the driver reviews the passenger back', async () => {
  await driver.goto(`/en/trip/${trip.id}?isDriver=true`);
  await driver
    .getByRole('link', { name: /^Leave a review: / })
    .first()
    .click();
  await expect(driver).toHaveURL(/toUserId=\d+/);

  await driver.getByRole('button', { name: '5 stars' }).click();
  const comment = `Polite passenger ${Date.now()}`;
  await driver.getByRole('textbox').fill(comment);
  await driver.getByRole('button', { name: 'Send' }).click();
  await expect(
    driver.getByText('Thank you! Your review is sent.'),
  ).toBeVisible();

  await passenger.goto('/en/user/profile');
  await expect(passenger.getByText(comment)).toBeVisible();
});
