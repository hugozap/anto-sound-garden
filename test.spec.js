const { test, expect } = require('@playwright/test');

test.describe('Anto Sound Garden', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3336');
    await page.evaluate(() => localStorage.removeItem('anto-sound-garden-saves'));
  });

  test('page loads with title "Anto Sound Garden"', async ({ page }) => {
    await expect(page).toHaveTitle('Anto Sound Garden');
    await expect(page.locator('h1')).toHaveText('Anto Sound Garden');
  });

  test('plant toolbar shows all 5 plant types', async ({ page }) => {
    const plantBtns = page.locator('.plant-btn');
    await expect(plantBtns).toHaveCount(5);
  });

  test('clicking a plant type selects it (visual indicator)', async ({ page }) => {
    const buttons = page.locator('.plant-btn');

    // First button should be selected by default
    await expect(buttons.nth(0)).toHaveClass(/selected/);
    await expect(buttons.nth(1)).not.toHaveClass(/selected/);

    // Click second button
    await buttons.nth(1).click();
    await expect(buttons.nth(1)).toHaveClass(/selected/);
    await expect(buttons.nth(0)).not.toHaveClass(/selected/);

    // Click third button
    await buttons.nth(2).click();
    await expect(buttons.nth(2)).toHaveClass(/selected/);
    await expect(buttons.nth(1)).not.toHaveClass(/selected/);
  });

  test('clicking on the garden canvas plants something', async ({ page }) => {
    const countEl = page.locator('#plant-count');
    await expect(countEl).toHaveText('0 plantas');

    // Click on the garden
    const garden = page.locator('.garden-wrapper');
    await garden.click({ position: { x: 200, y: 200 } });

    await expect(countEl).toHaveText('1 planta');

    // Plant another
    await garden.click({ position: { x: 300, y: 250 } });
    await expect(countEl).toHaveText('2 plantas');
  });

  test('Play/Pause button toggles state', async ({ page }) => {
    const playBtn = page.locator('#play-btn');
    await expect(playBtn).toContainText('Play');

    await playBtn.click();
    await expect(playBtn).toContainText('Stop');
    await expect(playBtn).toHaveClass(/playing/);

    await playBtn.click();
    await expect(playBtn).toContainText('Play');
    await expect(playBtn).not.toHaveClass(/playing/);
  });

  test('Clear button removes all plants', async ({ page }) => {
    const garden = page.locator('.garden-wrapper');
    const countEl = page.locator('#plant-count');

    // Plant some items
    await garden.click({ position: { x: 100, y: 150 } });
    await garden.click({ position: { x: 200, y: 200 } });
    await garden.click({ position: { x: 300, y: 180 } });
    await expect(countEl).toHaveText('3 plantas');

    // Clear
    await page.locator('#clear-btn').click();
    await expect(countEl).toHaveText('0 plantas');
  });

  test('garden canvas exists and has dimensions', async ({ page }) => {
    const canvas = page.locator('#garden-canvas');
    await expect(canvas).toBeVisible();

    const width = await canvas.evaluate(el => el.width);
    const height = await canvas.evaluate(el => el.height);
    expect(width).toBeGreaterThan(0);
    expect(height).toBeGreaterThan(0);
  });

  test('save and load buttons exist', async ({ page }) => {
    await expect(page.locator('#save-btn')).toBeVisible();
    await expect(page.locator('#load-btn')).toBeVisible();
  });

  test('save stores data and load shows list with saved item', async ({ page }) => {
    const garden = page.locator('.garden-wrapper');

    // Plant something
    await garden.click({ position: { x: 150, y: 200 } });
    await garden.click({ position: { x: 250, y: 250 } });

    // Save with a name
    page.on('dialog', async dialog => {
      await dialog.accept('Mi Jardin');
    });
    await page.locator('#save-btn').click();

    // Open load dropdown
    await page.locator('#load-btn').click();
    const dropdown = page.locator('#load-dropdown');
    await expect(dropdown).not.toHaveClass(/hidden/);

    // Should show saved item
    const items = page.locator('#saves-list li');
    await expect(items).toHaveCount(1);
    await expect(items.first().locator('.save-name')).toHaveText('Mi Jardin');
  });

  test('clicking saved item loads garden (plant count changes)', async ({ page }) => {
    const garden = page.locator('.garden-wrapper');
    const countEl = page.locator('#plant-count');

    // Plant 3 items
    await garden.click({ position: { x: 100, y: 150 } });
    await garden.click({ position: { x: 200, y: 200 } });
    await garden.click({ position: { x: 300, y: 180 } });
    await expect(countEl).toHaveText('3 plantas');

    // Save
    page.once('dialog', async dialog => {
      await dialog.accept('Test Garden');
    });
    await page.locator('#save-btn').click();

    // Clear garden
    await page.locator('#clear-btn').click();
    await expect(countEl).toHaveText('0 plantas');

    // Load the saved garden
    await page.locator('#load-btn').click();
    await page.locator('#saves-list li').first().click();

    await expect(countEl).toHaveText('3 plantas');
  });

  test('delete removes item from saves list', async ({ page }) => {
    const garden = page.locator('.garden-wrapper');

    // Plant and save
    await garden.click({ position: { x: 150, y: 200 } });
    page.once('dialog', async dialog => {
      await dialog.accept('To Delete');
    });
    await page.locator('#save-btn').click();

    // Open load dropdown and verify item exists
    await page.locator('#load-btn').click();
    await expect(page.locator('#saves-list li')).toHaveCount(1);

    // Click delete button
    await page.locator('#saves-list li .delete-save').first().click();

    // Item should be gone
    await expect(page.locator('#saves-list li')).toHaveCount(0);
  });

  test('clear button resets play state', async ({ page }) => {
    const garden = page.locator('.garden-wrapper');
    const playBtn = page.locator('#play-btn');
    const countEl = page.locator('#plant-count');

    // Plant something and start playing
    await garden.click({ position: { x: 200, y: 200 } });
    await playBtn.click();
    await expect(playBtn).toContainText('Stop');

    // Clear should also stop
    await page.locator('#clear-btn').click();
    await expect(countEl).toHaveText('0 plantas');
    await expect(playBtn).toContainText('Play');
    await expect(playBtn).not.toHaveClass(/playing/);
  });
});
