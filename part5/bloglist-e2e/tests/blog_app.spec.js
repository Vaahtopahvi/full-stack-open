import { test, expect } from '@playwright/test';
import { loginWith } from './helper';
import { log } from 'node:console';

test.describe('Blog App', () => {
  test.beforeEach(async ({ page, request }) => {
    await request.post('http://localhost:3003/api/testing/reset');
    await request.post('http://localhost:3003/api/users', {
      data: {
        name: 'Matti Luukkainen',
        username: 'mluukkai',
        password: 'salainen',
      },
    });
    await page.goto('http://localhost:5173');
  });

  test('Login form is shown', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible();
  });

  test.describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, 'mluukkai', 'salainen');
      await expect(page.getByText('logged in')).toBeVisible();
      // await page.getByRole('button', { name: 'logout' }).click();
    });
    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, 'mluukkai', 'wronk');
      // await page.getByRole('button', { name: 'login' }).click();
      await expect(page.getByText('wrong username or password')).toBeVisible();
    });
  });

  test.describe('when logged in', () => {
    test.beforeEach(async ({ page }) => {
      await loginWith(page, 'mluukkai', 'salainen');
      // await page.getByRole('button', { name: 'login' }).click();
    });
    test('a new blog can be created', async ({ page }) => {
      await page.getByRole('button', { name: 'new blog' }).click();
      await page.getByLabel('title').fill('rubikin muistelmat');
      await page.getByLabel('author').fill('rubik');
      await page.getByLabel('url').fill('test.site');
      await page.getByRole('button', { name: 'create' }).click();
      await expect(
        page.getByText('rubikin muistelmat rubikview'),
      ).toBeVisible();
    });
    test('added blog can be liked', async ({ page }) => {
      // Create a blog inside the like test before clicking view, then click like and assert that likes: 1 is visible.
      // await page.getByRole('button', { name: 'login' }).click();
      await page.getByRole('button', { name: 'new blog' }).click();
      await page.getByLabel('title').fill('rubikin muistelmat');
      await page.getByLabel('author').fill('rubik');
      await page.getByLabel('url').fill('test.site');
      await page.getByRole('button', { name: 'create' }).click();
      await expect(
        page.getByText('rubikin muistelmat rubikview'),
      ).toBeVisible();
      await page.getByRole('button', { name: 'view' }).click();
      await page.getByRole('button', { name: 'like', exact: true }).click();
      await expect(page.getByText('likes: 1')).toBeVisible();
    });
  });
});
