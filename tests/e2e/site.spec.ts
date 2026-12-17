import { expect, test } from '@playwright/test';

const LESSONS = [
  'numere-naturale/clase',
  'numere-naturale/forma-generala',
  'numere-naturale/axa',
  'numere-naturale/comparare-rotunjire',
  'numere-naturale/detectiv',
  'adunare-scadere/proprietati',
  'adunare-scadere/scaderea',
  'adunare-scadere/paranteze',
  'adunare-scadere/cifre-ascunse',
  'sume-gauss/suma-1-n',
  'sume-gauss/de-la-a-la-b',
  'sume-gauss/sume-cu-pas',
];

test('home page lists the chapters and links to the first one', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: /Numere naturale/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Numere naturale');
});

for (const lesson of LESSONS) {
  test(`${lesson} renders without errors or sideways scrolling`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${lesson}/`);
    await expect(page.locator('.lab__scene')).toBeVisible();
    await expect(page.locator('.prose h2').first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test(`${lesson} quiz gives feedback`, async ({ page }) => {
    await page.goto(`${lesson}/quiz/`);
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

test('addition: pairing 24 + 126 and 79 + 71 gives round sums and 450', async ({ page }) => {
  await page.goto('adunare-scadere/proprietati/');
  const tile = (v: number) => page.locator('.tile', { hasText: new RegExp(`^${v}`) }).first();
  await tile(24).click();
  await tile(126).click();
  await tile(79).click();
  await tile(71).click();
  await page.locator('.tile').nth(0).click();
  await page.locator('.tile').nth(1).click();
  await page.locator('.tile').nth(0).click();
  await page.locator('.tile').nth(1).click();
  await expect(page.locator('.sum-line')).toContainText('450');
  await expect(page.locator('.lab__scene .note--ok')).toContainText('Perfect');
});

test('subtraction: the missing number gets an explanation and the check', async ({ page }) => {
  await page.goto('adunare-scadere/scaderea/');
  await expect(page.locator('.lab__panel')).toContainText('100 − 20 = 80');
  await page.getByRole('radio', { name: 'Află numărul lipsă' }).click();
  await page.locator('#lipsa').fill('0');
  await page.getByRole('button', { name: 'Verifică' }).click();
  await expect(page.getByRole('status')).toContainText('Proba');
});

test('brackets: wrong order is explained, right order solves the notebook exercise', async ({ page }) => {
  await page.goto('adunare-scadere/paranteze/');
  await page.getByRole('button', { name: 'semnul −' }).first().click();
  await expect(page.getByRole('status')).toContainText('întâi calculezi ce e în paranteze');
  for (const label of ['calculează 90 − 67', 'calculează 23 + 17', 'calculează 41 − 40', 'calculează 35 − 23', 'calculează 12 − 1']) {
    await page.getByRole('button', { name: label }).click();
  }
  await expect(page.getByRole('status')).toContainText('Rezultatul este 11');
  await page.getByRole('radio', { name: 'Desfă paranteza' }).click();
  await page.getByRole('button', { name: /semnul dinaintea lui 43/ }).click();
  await page.getByRole('button', { name: /semnul dinaintea lui 19/ }).click();
  await page.getByRole('button', { name: /semnul dinaintea lui 19/ }).click();
  await page.getByRole('button', { name: 'Verifică' }).click();
  await expect(page.getByRole('status')).toContainText('Corect!');
});

test('hidden digits: a = 0, b = 9 and the magic square', async ({ page }) => {
  await page.goto('adunare-scadere/cifre-ascunse/');
  await page.getByRole('button', { name: 'litera a' }).click();
  await page.locator('.key', { hasText: /^0$/ }).click();
  await page.locator('.key', { hasText: /^9$/ }).click();
  await expect(page.getByRole('status')).toContainText('3069 + 4899 = 7968');
  await page.getByRole('radio', { name: 'Pătrat magic' }).click();
  for (const [name, v] of [['a', 10], ['b', 7], ['c', 9], ['d', 6], ['e', 4]] as const) {
    await page.getByLabel(`celula ${name}`).fill(String(v));
  }
  await expect(page.getByRole('status')).toContainText('Bravo');
});

test('Gauss: the doubled staircase and S30 = 465', async ({ page }) => {
  await page.goto('sume-gauss/suma-1-n/');
  await page.getByLabel('Pune a doua scară, întoarsă').check();
  await expect(page.locator('.caption')).toContainText('6 · 7 = 42');
  await page.getByRole('radio', { name: 'Exersează' }).click();
  await page.getByLabel('Suma').fill('55');
  await page.getByRole('button', { name: 'Verifică' }).click();
  await expect(page.getByRole('status')).toContainText('Corect!');
  await page.getByRole('button', { name: 'Următorul' }).click();
  await page.getByLabel('Suma').fill('930');
  await page.getByRole('button', { name: 'Verifică' }).click();
  await expect(page.getByRole('status')).toContainText('Ai uitat să împarți la 2');
});

test('ranges: cutting S10 instead of S9 is caught', async ({ page }) => {
  await page.goto('sume-gauss/de-la-a-la-b/');
  await page.getByRole('radio', { name: 'Exersează' }).click();
  await page.getByLabel('Suma').fill(String(1225 - 55));
  await page.getByRole('button', { name: 'Verifică' }).click();
  await expect(page.getByRole('status')).toContainText('ai tăiat și pe 10');
});

test('step sums: 3 + 7 + … + 103 has 26 terms and sum 1378', async ({ page }) => {
  await page.goto('sume-gauss/sume-cu-pas/');
  await expect(page.locator('.lab__panel')).toContainText('(103 − 3) : 4 + 1 = 25 + 1 = 26');
  await page.getByRole('radio', { name: 'Exersează' }).click();
  await page.getByLabel('Câți termeni?').fill('25');
  await page.getByLabel('S =').fill('1378');
  await page.getByRole('button', { name: 'Verifică' }).click();
  await expect(page.getByRole('status')).toContainText('mai adaugă 1');
});
