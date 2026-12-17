import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** The heading's top must sit just below the sticky header, i.e. the anchor is what the reader sees. */
async function expectAnchorAtTop(page: Page, anchor: string) {
  await expect
    .poll(
      async () => {
        const top = await page.locator(`#${anchor}`).evaluate((el) => el.getBoundingClientRect().top);
        return top >= 56 && top < 160 ? 'at top' : `top=${Math.round(top)}`;
      },
      { timeout: 5_000 },
    )
    .toBe('at top');
}

test('a deep link to a sub-item lands on that sub-item', async ({ page }) => {
  await page.goto('/#rf-21-4-5');
  await page.waitForLoadState('networkidle');
  await expectAnchorAtTop(page, 'rf-21-4-5');
  await expect(page.locator('#rf-21-4-5')).toContainText('Página da Persona');
});

test('legacy anchors still resolve', async ({ page }) => {
  for (const anchor of ['rf-1', 'rf-25', 'rnf-1-5', 'rnf-6-1']) {
    await page.goto(`/#${anchor}`);
    await expect(page.locator(`#${anchor}`)).toBeVisible();
  }
});

test('Ctrl+K opens the search; picking a result scrolls to the sub-item', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  const input = page.getByRole('combobox', { name: 'Buscar requisitos' });
  await expect(input).toBeFocused();
  await input.fill('esta historia nao esta mais disponivel');
  const option = page.getByRole('option').first();
  await expect(option).toContainText('RF 21.4.6');
  await expect(option.locator('mark')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expectAnchorAtTop(page, 'rf-21-4-6');
  await expect(page).toHaveURL(/#rf-21-4-6$/);
});

test('"/" opens the search and a code finds its sub-item first', async ({ page }) => {
  await page.goto('/');
  await page.locator('body').press('/');
  await page.getByRole('combobox', { name: 'Buscar requisitos' }).fill('18.10.2');
  await expect(page.getByRole('option').first()).toContainText('Cartões de Indicadores');
});

test('a citation in the text is a link to the cited sub-item', async ({ page }) => {
  await page.goto('/#rf-21-4-5');
  const citation = page.locator('#rf-21-4-5 ~ p a[data-reference]', { hasText: 'RF 7.2' }).first();
  await citation.click();
  await expectAnchorAtTop(page, 'rf-7-2');
});

test.describe('desktop navigation', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1200, 'sidebar and "Nesta seção" are desktop-only');

  test('scroll-spy highlights the current requirement and sub-item', async ({ page }) => {
    await page.goto('/#rf-13-8-1');
    await page.waitForLoadState('networkidle');
    const sidebar = page.getByRole('navigation', { name: 'Sumário dos requisitos' });
    await expect(sidebar.locator('[aria-current="location"]')).toContainText('Campanhas de Divulgação');
    const onThisPage = page.getByRole('navigation', { name: /Nesta seção/ });
    await expect(onThisPage.locator('[aria-current="location"]')).toContainText('Campanha em Destaque');
  });

  test('clicking a sidebar item scrolls to it', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Sumário dos requisitos' }).getByRole('link', { name: /RF 24/ }).click();
    await expectAnchorAtTop(page, 'rf-24');
  });
});

test.describe('mobile', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) > 400, 'phone layout only');

  test('the menu button opens the summary drawer and navigates', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Abrir sumário' }).click();
    await page.getByRole('navigation', { name: 'Sumário dos requisitos' }).getByRole('link', { name: /NF 1/ }).click();
    await expectAnchorAtTop(page, 'rnf-1');
  });

  test('the page never scrolls horizontally', async ({ page }) => {
    await page.goto('/');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test('back to top appears after scrolling and returns to the top', async ({ page }) => {
  await page.goto('/#rf-10');
  const button = page.getByRole('button', { name: 'Voltar ao topo' });
  await expect(button).toBeVisible();
  await button.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('dark theme toggles and persists across reloads', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Ativar modo escuro' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.getByRole('button', { name: 'Ativar modo claro' })).toBeVisible();
});

test('clicking a mockup image opens it enlarged', async ({ page }) => {
  await page.goto('/#rf-18');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: /Ampliar imagem: Layout do Painel Administrativo/ }).click();
  await expect(page.locator('.yarl__root')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.yarl__root')).toBeHidden();
});

for (const theme of ['light', 'dark'] as const) {
  test(`has no WCAG A/AA violations (${theme})`, async ({ page }) => {
    await page.goto('/');
    if (theme === 'dark') await page.getByRole('button', { name: 'Ativar modo escuro' }).click();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}
