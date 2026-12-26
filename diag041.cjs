const fs = require('node:fs');
const crypto = require('node:crypto');
const { chromium } = require('playwright');

const BASE = 'http://localhost:3000';
const PAGE = '/smarttools/medical-monitoring/tool-041-hematocrit-monitor';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);

(async () => {
  // 1) What does the server actually serve vs. what is on disk?
  const html = await (await fetch(BASE + PAGE)).text();
  const srcs = [...new Set([...html.matchAll(/src="([^"]*\/_next\/[^"]+)"/g)].map((m) => m[1]))];
  console.log('== served scripts ==');
  console.log('total scripts:', srcs.length);
  const toolScripts = srcs.filter((s) => s.includes('tool-041') || s.includes('page-'));
  console.log('tool/page scripts:', toolScripts);
  for (const s of toolScripts) {
    const res = await fetch(BASE + s);
    const buf = Buffer.from(await res.arrayBuffer());
    console.log('SERVED', s, 'len', buf.length, 'sha', sha(buf),
      'hasEval', buf.includes('evaluateHematocritDraft'), 'hasDate', buf.includes('date"'));
  }
  const dir = '.next/static/chunks/app/smarttools/medical-monitoring/tool-041-hematocrit-monitor';
  console.log('== on-disk chunks ==');
  for (const f of fs.readdirSync(dir)) {
    const b = fs.readFileSync(dir + '/' + f);
    console.log('ONDISK', f, 'len', b.length, 'sha', sha(b), 'hasDate', b.includes('date"'));
  }

  // 2) Build vs source freshness
  const st = (p) => fs.statSync(p).mtime.toISOString();
  console.log('== mtimes ==');
  console.log('BUILD_ID', st('.next/BUILD_ID'));
  console.log('client page.js', st(dir + '/page.js'));
  console.log('component', st('components/tools/tool-041-hematocrit-monitor.tsx'));
  console.log('contract', st('lib/tools/r6/tool-041-hematocrit-monitor-contract.ts'));

  // 3) Runtime: does ANY React state update (inputs AND selects)?
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const logs = [];
  page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') logs.push('console: ' + m.text().slice(0, 200)); });
  await page.goto(BASE + PAGE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  const state = () => page.locator('[data-r6-state]').first().getAttribute('data-r6-state').catch(() => 'NONE');
  const hint = () => page.locator('p').first().innerText().catch(() => '');
  console.log('== runtime ==');
  console.log('initial state:', await state());
  console.log('initial hint:', (await hint()).slice(0, 140));

  const hct = page.locator('input[data-r6-field="hct"]');
  const date = page.locator('input[data-r6-field="date"]');
  await hct.nth(0).fill('45.0');
  await date.nth(0).fill('2025-08-01');
  console.log('after hct0/date0:', await state());
  await hct.nth(1).fill('48.0');
  await date.nth(1).fill('2025-09-01');
  console.log('after hct1/date1:', await state());
  await page.selectOption('select[data-r6-field="sex"]', 'male');
  console.log('after sex:', await state());
  await page.locator('input[data-r6-field="weeks"]').fill('6');
  console.log('after weeks:', await state());
  await page.selectOption('select[data-r6-field="on-cycle"]', 'yes');
  console.log('after oncycle:', await state());
  console.log('summary count:', await page.locator('[data-r6-summary="full"]').count());
  console.log('logs:', logs);
  await browser.close();
})().catch((e) => { console.error('DIAG FAILED:', e.message); process.exit(1); });