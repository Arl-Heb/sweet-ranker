import { test, expect } from '@playwright/test';
import { findLayoutProblems } from './findLayoutProblems.js';

// Phones (including a small one and landscape), a tablet, and laptop and desktop screens
const SIZES = [
  [320, 568], [390, 844], [844, 390], [768, 1024], [1024, 768], [1440, 900],
];

for (const [width, height] of SIZES) {
  test(`nothing overlaps at ${width}x${height}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 900, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));

    const problems = [];
    const check = async screen => {
      await page.waitForTimeout(250);
      const found = await page.evaluate(findLayoutProblems);
      problems.push(...found.map(p => `${screen}: ${p}`));
    };
    const pick = async (times, key = 'ArrowLeft') => {
      for (let i = 0; i < times; i++) {
        await page.keyboard.press(key);
        await page.waitForTimeout(560);
      }
    };

    await page.goto('/');
    await check('start');

    // A long name, the shortest game, and a milestone cheer on the way
    await page.getByLabel('Your name').fill('Alexandra-Rose');
    await page.getByRole('radio', { name: /Kiwi classics/ }).click();
    await page.getByText("Let's Go!").click();
    await page.waitForTimeout(700);
    await check('picking');
    await pick(6);
    await check('cheer');
    await page.keyboard.press('Shift+ArrowLeft');
    await page.waitForTimeout(500);
    await check('never tried');

    // Leave and come back to the saved game
    await page.reload();
    await check('start with a saved game');
    await page.getByText(/Carry on/).click();
    for (let i = 0; i < 40 && await page.locator('.swipe-layout').count(); i++) await pick(1);
    await expect(page.getByText('Full list')).toBeVisible();
    await check('results');
    await page.getByText('Tier list').click();
    await check('tier list');

    expect(errors).toEqual([]);
    expect(problems).toEqual([]);
    await context.close();
  });
}
