import { test, expect } from '@playwright/test';

test('Tool 041 diagnostic - event path trace', async ({ page }) => {
  // Capture console
  const consoleMessages: string[] = [];
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    const text = `[${msg.type()}] ${msg.text()}`;
    consoleMessages.push(text);
    if (msg.type() === 'error') consoleErrors.push(text);
  });
  page.on('pageerror', (err) => {
    consoleErrors.push(`[PAGEERROR] ${err.message}\n${err.stack}`);
  });

  // Capture network failures
  const networkFailures: string[] = [];
  page.on('requestfailed', (req) => {
    networkFailures.push(`${req.method()} ${req.url()} — ${req.failure()?.errorText}`);
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      networkFailures.push(`${res.status()} ${res.url()}`);
    }
  });

  await page.goto('http://localhost:3000/smarttools/medical-monitoring/tool-041-hematocrit-monitor', { waitUntil: 'networkidle' });

  // 1. Hydration check
  const hydrationState = await page.evaluate(() => {
    const hasNextData = !!(window as any).__NEXT_DATA__;
    const hasReactHook = !!(window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__;
    const reactRoot = document.getElementById('__next') || document.querySelector('[data-reactroot]');
    const fiberKeys = reactRoot ? Object.keys(reactRoot).filter(k => k.startsWith('__reactFiber') || k.startsWith('__reactProps')) : [];
    const firstInput = document.querySelector('input[data-r6-field="hct"]') as any;
    const inputFiberKeys = firstInput ? Object.keys(firstInput).filter(k => k.startsWith('__react')) : [];
    return { hasNextData, hasReactHook, fiberKeys, inputFiberKeys, reactRootExists: !!reactRoot };
  });

  console.log('=== HYDRATION STATE ===');
  console.log(JSON.stringify(hydrationState, null, 2));

  // 2. Check if React event handlers are attached to inputs
  const eventHandlerCheck = await page.evaluate(() => {
    const input = document.querySelector('input[data-r6-field="hct"]') as any;
    if (!input) return { error: 'no input found' };
    const propsKey = Object.keys(input).find(k => k.startsWith('__reactProps'));
    const fiberKey = Object.keys(input).find(k => k.startsWith('__reactFiber'));
    const props = propsKey ? input[propsKey] : null;
    return {
      hasPropsKey: !!propsKey,
      hasFiberKey: !!fiberKey,
      onChangeType: props?.onChange ? typeof props.onChange : 'none',
      onChangeString: props?.onChange ? props.onChange.toString().slice(0, 200) : 'none',
    };
  });

  console.log('=== EVENT HANDLER CHECK ===');
  console.log(JSON.stringify(eventHandlerCheck, null, 2));

  // 3. Add native event listeners to track what fires
  await page.evaluate(() => {
    const inputs = document.querySelectorAll('input[data-r6-field="hct"], input[data-r6-field="date"], input[data-r6-field="weeks"]');
    inputs.forEach((el, idx) => {
      el.addEventListener('input', (e) => {
        console.log(`[NATIVE INPUT EVENT] idx=${idx} field=${(el as any).dataset.r6Field} value="${(el as HTMLInputElement).value}"`);
      }, true);
      el.addEventListener('change', (e) => {
        console.log(`[NATIVE CHANGE EVENT] idx=${idx} field=${(el as any).dataset.r6Field} value="${(el as HTMLInputElement).value}"`);
      }, true);
    });
  });

  // 4. Fill first reading
  const hct0 = page.locator('input[data-r6-field="hct"]').nth(0);
  const date0 = page.locator('input[data-r6-field="date"]').nth(0);

  await hct0.click();
  await hct0.fill('45.0');
  await page.waitForTimeout(300);

  await date0.click();
  await date0.fill('2026-08-01');
  await page.waitForTimeout(300);

  const afterFirstReading = await page.evaluate(() => {
    const stateEl = document.querySelector('[data-r6-state]');
    const hctInputs = Array.from(document.querySelectorAll('input[data-r6-field="hct"]'));
    const dateInputs = Array.from(document.querySelectorAll('input[data-r6-field="date"]'));
    return {
      uiState: stateEl?.getAttribute('data-r6-state'),
      hctValues: hctInputs.map((el: any) => el.value),
      dateValues: dateInputs.map((el: any) => el.value),
    };
  });

  console.log('=== AFTER FIRST READING ===');
  console.log(JSON.stringify(afterFirstReading, null, 2));

  // 5. Fill second reading + context
  const hct1 = page.locator('input[data-r6-field="hct"]').nth(1);
  const date1 = page.locator('input[data-r6-field="date"]').nth(1);
  await hct1.click();
  await hct1.fill('48.0');
  await page.waitForTimeout(300);
  await date1.click();
  await date1.fill('2026-09-01');
  await page.waitForTimeout(300);

  await page.selectOption('select[data-r6-field="sex"]', 'male');
  await page.waitForTimeout(200);
  const weeksInput = page.locator('input[data-r6-field="weeks"]');
  await weeksInput.click();
  await weeksInput.fill('6');
  await page.waitForTimeout(200);
  await page.selectOption('select[data-r6-field="on-cycle"]', 'yes');
  await page.waitForTimeout(500);

  // 6. Final state
  const finalState = await page.evaluate(() => {
    const stateEl = document.querySelector('[data-r6-state]');
    const summaryEl = document.querySelector('[data-r6-summary="full"]');
    const hctInputs = Array.from(document.querySelectorAll('input[data-r6-field="hct"]'));
    const dateInputs = Array.from(document.querySelectorAll('input[data-r6-field="date"]'));
    const sexSelect = document.querySelector('select[data-r6-field="sex"]') as HTMLSelectElement;
    const weeksInput = document.querySelector('input[data-r6-field="weeks"]') as HTMLInputElement;
    const onCycleSelect = document.querySelector('select[data-r6-field="on-cycle"]') as HTMLSelectElement;
    return {
      uiState: stateEl?.getAttribute('data-r6-state'),
      summaryVisible: !!summaryEl,
      hctValues: hctInputs.map((el: any) => el.value),
      dateValues: dateInputs.map((el: any) => el.value),
      sex: sexSelect?.value,
      weeks: weeksInput?.value,
      onCycle: onCycleSelect?.value,
    };
  });

  console.log('=== FINAL STATE ===');
  console.log(JSON.stringify(finalState, null, 2));

  // 7. Check React fiber state (draft)
  const reactStateCheck = await page.evaluate(() => {
    const root = document.querySelector('section[data-r6-tool]') as any;
    if (!root) return { error: 'no section found' };
    const fiberKey = Object.keys(root).find(k => k.startsWith('__reactFiber'));
    if (!fiberKey) return { error: 'no fiber key', keys: Object.keys(root) };
    let fiber = root[fiberKey];
    let depth = 0;
    while (fiber && depth < 50) {
      if (fiber.memoizedState && fiber.memoizedProps) {
        const state = fiber.memoizedState;
        if (state && state.memoizedState && typeof state.memoizedState === 'object' && 'readings' in (state.memoizedState || {})) {
          return {
            found: true,
            depth,
            draftState: JSON.stringify(state.memoizedState),
            fiberType: fiber.type?.name || fiber.type?.displayName || 'unknown',
          };
        }
      }
      fiber = fiber.return;
      depth++;
    }
    return { found: false, depth, lastFiberType: fiber?.type?.name || 'none' };
  });

  console.log('=== REACT STATE (FIBER) ===');
  console.log(JSON.stringify(reactStateCheck, null, 2));

  // Print all captured console messages
  console.log('=== ALL CONSOLE MESSAGES ===');
  consoleMessages.forEach(m => console.log(m));

  console.log('=== CONSOLE ERRORS ===');
  consoleErrors.forEach(e => console.log(e));

  console.log('=== NETWORK FAILURES ===');
  networkFailures.forEach(f => console.log(f));
});