import { test, expect } from '@playwright/test';

test('Tool 041 Hematocrit Monitor smoke test', async ({ page }) => {
  // Navigate to Tool 041
  await page.goto('http://localhost:3000/smarttools/medical-monitoring/tool-041-hematocrit-monitor');

  // Verify heading
  const heading = page.locator('h1');
  await expect(heading).toContainText(/Hematocrit Monitor/i);

  // Interaction: Add reading (Note: Initial page has 2, adding one more to reach 3)
  await page.click('button:has-text("Add reading")');

  // Fill first reading
  const hctInputs = page.locator('input[data-r6-field="hct"]');
  const dateInputs = page.locator('input[data-r6-field="date"]');

  await hctInputs.nth(0).fill('45.0');
  await dateInputs.nth(0).fill('2026-12-01');

  // Fill second reading
  await hctInputs.nth(1).fill('46.0');
  await dateInputs.nth(1).fill('2026-12-15');

  // Fill third reading
  await hctInputs.nth(2).fill('47.0');
  await dateInputs.nth(2).fill('2026-12-24');

  // Fill required context
  await page.selectOption('select[data-r6-field="sex"]', 'male');
  await page.fill('input[data-r6-field="weeks"]', '4');
  await page.selectOption('select[data-r6-field="on-cycle"]', 'yes');

  // Verify state changes to FULL (state indicator)
  const stateIndicator = page.locator('[data-r6-state="FULL"]');
  await expect(stateIndicator).toBeVisible();

  // Verify summary calculation
  const summary = page.locator('[data-r6-summary="full"]');
  await expect(summary).toBeVisible();
});
