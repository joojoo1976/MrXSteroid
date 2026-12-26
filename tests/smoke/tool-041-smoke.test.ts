import { test, expect } from '@playwright/test';

test('Tool 041 Hematocrit Monitor smoke test', async ({ page }) => {
  // Navigate to Tool 041
  await page.goto('http://localhost:3000/smarttools/medical-monitoring/tool-041-hematocrit-monitor');

  // Verify heading
  const heading = page.locator('h1');
  await expect(heading).toContainText(/Hematocrit Monitor|هيماتوكريت/i);

  const hctInputs = page.locator('input[data-r6-field="hct"]');
  const dateInputs = page.locator('input[data-r6-field="date"]');

  // Fill readings using fill() — React is now hydrated and onChange fires
  await hctInputs.nth(0).click();
  await hctInputs.nth(0).fill('45.0');
  await dateInputs.nth(0).click();
  await dateInputs.nth(0).fill('2026-08-01');

  await hctInputs.nth(1).click();
  await hctInputs.nth(1).fill('48.0');
  await dateInputs.nth(1).click();
  await dateInputs.nth(1).fill('2026-09-01');

  // Fill required context
  await page.selectOption('select[data-r6-field="sex"]', 'male');
  const weeksInput = page.locator('input[data-r6-field="weeks"]');
  await weeksInput.click();
  await weeksInput.fill('6');
  await page.selectOption('select[data-r6-field="on-cycle"]', 'yes');

  // Allow React state dispatch
  await page.waitForTimeout(500);

  // Verify state changes to FULL (state indicator)
  const stateIndicator = page.locator('[data-r6-state="FULL"]');
  await expect(stateIndicator).toBeVisible();

  // Verify summary calculation
  const summary = page.locator('[data-r6-summary="full"]');
  await expect(summary).toBeVisible();
});
