
import { test, expect } from '@playwright/test';

test('user can search, save, and delete a recipe', async ({ page }) => {

  test.setTimeout(120000);

  // Print browser errors
  page.on('pageerror', error => {
    console.log('Browser error:', error.message);
  });

  // Print console errors
  page.on('console', message => {
    if (message.type() === 'error') {
      console.log('Console error:', message.text());
    }
  });

  // Print failed network requests
  page.on('requestfailed', request => {
    console.log('Failed request:', request.url());
    console.log('Reason:', request.failure()?.errorText);
  });

  // Print recipe API response status
  page.on('response', response => {
    if (response.url().includes('/api/recipes')) {
      console.log('API URL:', response.url());
      console.log('API status:', response.status());
    }
  });

  await page.goto('/');

  await page.getByLabel('What would you like to eat?')
    .selectOption('vegetarian');

  await page.getByRole('textbox', {
    name: 'Enter ingredients separated by commas'
  }).fill('potato,tomato,mushrooms,onions');

  await page.getByRole('button', {
    name: 'Search recipes'
  }).click();

  await expect(page).toHaveURL(/\/recipes/);

  const recipeCard = page.locator('a[href^="/recipe/"]').first();

  try {
    await expect(recipeCard).toBeVisible({ timeout: 90000 });
  } catch (error) {
    console.log('Current URL:', page.url());
    console.log('Page content:', await page.locator('body').innerText());
    throw error;
  }

  await recipeCard.click();

  await page.getByRole('button', {
    name: 'Save Recipe'
  }).click();

  await expect(
    page.getByRole('button', { name: /Recipe Saved/ })
  ).toBeVisible();

  await page.getByRole('link', { name: 'Saved' }).click();

  await expect(
    page.getByRole('heading', { name: 'Saved Recipes' })
  ).toBeVisible();

  const deleteButton = page.getByRole('button', {
    name: 'Delete saved recipe'
  });

  await expect(deleteButton.first()).toBeVisible();

  await deleteButton.first().click();

  await expect(
    page.getByText('No saved recipes yet.')
  ).toBeVisible();
});
