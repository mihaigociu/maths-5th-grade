import { expect, test } from '@playwright/test';

const LESSONS = ['clase', 'forma-generala', 'axa', 'comparare-rotunjire', 'detectiv'];

test('home page lists the chapters and links to the first one', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: /Numere naturale/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Numere naturale');
});

for (const lesson of LESSONS) {
  test(`${lesson} renders without errors or sideways scrolling`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`numere-naturale/${lesson}/`);
    await expect(page.locator('.lab__scene')).toBeVisible();
    await expect(page.locator('.prose h2').first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test(`${lesson} quiz gives feedback`, async ({ page }) => {
    await page.goto(`numere-naturale/${lesson}/quiz/`);
    await page.locator('.option').first().click();
    await page.getByRole('button', { name: 'Verifică' }).click();
    await expect(page.getByRole('status')).toContainText(/Corect!|Nu chiar/);
  });
}

test('class table: typing a number reads it in words', async ({ page }) => {
  await page.goto('numere-naturale/clase/');
  await page.getByLabel('Scrie un număr').fill('703400124');
  await expect(page.locator('.words')).toContainText('șapte sute trei milioane patru sute de mii o sută douăzeci și patru');
  await page.getByRole('button', { name: 'cifra 4, sute de mii' }).click();
  await expect(page.locator('.lab__panel')).toContainText('400 000');
});

test('general form: arrows change the digit and the formula', async ({ page }) => {
  await page.goto('numere-naturale/forma-generala/');
  await page.getByRole('button', { name: 'mărește c' }).click();
  await expect(page.locator('.lab__panel .card').first()).toContainText('458 = 100·4 + 10·5 + 8');
});

test('number line: placing A(2), B(4), C(7), D(9)', async ({ page }) => {
  await page.goto('numere-naturale/axa/');
  await page.getByRole('radio', { name: 'Pune punctele' }).click();
  const svg = page.locator('.lab__scene svg');
  // Click at the tick for each value (ticks are labelled under the axis)
  for (const v of [2, 4, 7, 9]) {
    const box = await svg.locator('text.tick', { hasText: new RegExp(`^${v}$`) }).boundingBox();
    await page.mouse.click(box!.x + box!.width / 2, box!.y - 15);
  }
  await expect(page.locator('.note--ok')).toContainText('Bravo');
});

test('rounding: 5449 to hundreds is 5400', async ({ page }) => {
  await page.goto('numere-naturale/comparare-rotunjire/');
  await expect(page.locator('.lab__panel')).toContainText('5449 ≈ 5400');
  await page.getByRole('radio', { name: 'zeci' }).click();
  await expect(page.locator('.lab__panel')).toContainText('5449 ≈ 5450');
});

test('detective: 73111 is the largest with product 21; 71113 is valid but not the largest', async ({ page }) => {
  await page.goto('numere-naturale/detectiv/');
  const type = async (digits: string) => {
    await page.getByRole('button', { name: /^cifra a/ }).click();
    for (const d of digits) await page.locator('.key', { hasText: new RegExp(`^${d}$`) }).click();
  };
  await type('71113');
  await page.getByRole('button', { name: 'Verifică' }).click();
  await expect(page.getByRole('status')).toContainText('nu e cel mai mare');
  await type('73111');
  await page.getByRole('button', { name: 'Verifică' }).click();
  await expect(page.getByRole('status')).toContainText('73 111 este cel mai mare');
});
