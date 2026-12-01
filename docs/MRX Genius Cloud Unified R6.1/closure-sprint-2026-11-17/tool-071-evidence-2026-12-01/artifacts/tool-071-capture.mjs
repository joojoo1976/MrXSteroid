import fs from 'node:fs';
import path from 'node:path';

const BASE = 'http://127.0.0.1:3107';
const ROUTE = '/smarttools/medical-monitoring/tool-071-antioxidant-manager';
const OUT = process.argv[2];
const SHOTS = path.join(OUT, 'screenshots');
const DOWNLOADS = path.join(OUT, 'downloads');
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(DOWNLOADS, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const targets = await fetch('http://127.0.0.1:9223/json/list').then((r) => r.json());
const target = targets.find((t) => t.type === 'page');
if (!target) throw new Error('no page target');

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
let nextId = 0;
const pending = new Map();
ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id) {
    const item = pending.get(msg.id);
    if (!item) return;
    pending.delete(msg.id);
    if (msg.error) item.reject(new Error(JSON.stringify(msg.error)));
    else item.resolve(msg.result);
  }
};
function send(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text + ' ' + (result.exceptionDetails.exception?.description || ''));
  return result.result.value;
}
async function waitFor(expression, timeout = 15000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await evaluate(expression)) return true;
    await sleep(100);
  }
  throw new Error('timeout waiting for ' + expression);
}
async function navigate(route) {
  requests.length = 0;
  consoleErrors.length = 0;
  await send('Page.navigate', { url: BASE + route + '?capture=' + Date.now() });
  await waitFor("document.readyState === 'complete' && !!document.querySelector('[data-r6-state]')");
  await sleep(350);
}
async function setInput(field, value) {
  await evaluate("(() => { const el = document.querySelector('[data-r6-input=\"" + field + "\"]'); if (!el) throw new Error('missing input " + field + "'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(el, '" + value + "'); el.dispatchEvent(new Event('input', { bubbles: true })); return true; })()");
  await sleep(120);
}
async function clickValue(field, value) {
  await evaluate("(() => { const el = document.querySelector('[data-r6-field=\"" + field + "\"] [data-r6-value=\"" + value + "\"]'); if (!el) throw new Error('missing option " + field + "=" + value + "'); el.click(); return true; })()");
  await sleep(120);
}
async function fillAll() {
  await setInput('fruitVegServings', '6');
  await clickValue('coq10', 'yes');
  await clickValue('vitaminCE', 'no');
  await clickValue('zincSelenium', 'yes');
  await clickValue('highOxidativeLifestyle', 'yes');
  await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'FULL'");
}
async function setWindowSize(width, height) {
  const win = await send('Browser.getWindowForTarget', { targetId: target.id });
  await send('Browser.setWindowBounds', { windowId: win.windowId, bounds: { width, height, windowState: 'normal' } });
}
async function shot(name) {
  const width = await evaluate('window.innerWidth');
  const height = Math.min(await evaluate('document.documentElement.scrollHeight'), 10000);
  const result = await send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width, height, scale: 1 },
  });
  fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(result.data, 'base64'));
}
function state() {
  return evaluate("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') || null");
}
function attr(selector, name) {
  return evaluate("document.querySelector('" + selector + "')?.getAttribute('" + name + "') ?? null");
}
function text(selector) {
  return evaluate("document.querySelector('" + selector + "')?.textContent ?? ''");
}
const results = [];
function check(scenario, name, pass, actual) {
  results.push({ scenario, name, pass: Boolean(pass), actual });
}

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await setWindowSize(1280, 900);
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
try {
  await send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: DOWNLOADS });
} catch (error) {
  await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DOWNLOADS });
}
const requests = [];
const requestLog = [];
const consoleErrors = [];
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.method === 'Network.requestWillBeSent') {
    const request = msg.params.request;
    requests.push(request.url);
    requestLog.push({ url: request.url, method: request.method, postData: request.postData ?? null });
  }
  if (msg.method === 'Runtime.exceptionThrown') consoleErrors.push(msg.params.exceptionDetails.text);
});

// 1 - EN EMPTY
await navigate('/en' + ROUTE);
await shot('tool-071-en-empty');
check('en-empty', 'state is EMPTY', await state() === 'EMPTY', await state());
check('en-empty', 'English title rendered', (await text('h1')).includes('Antioxidant Manager'), await text('h1'));
check('en-empty', 'main dir is ltr', await attr('main', 'dir') === 'ltr', await attr('main', 'dir'));
check('en-empty', 'no result card', await evaluate("!document.querySelector('[data-r6-fruitveg]')"), true);
check('en-empty', 'export disabled', await evaluate("document.querySelector('[data-r6-action=export]')?.disabled === true"), true);

// 2 - EN PARTIAL
await setInput('fruitVegServings', '6');
check('en-partial', 'state is PARTIAL', await state() === 'PARTIAL', await state());
check('en-partial', 'no observation rendered', await evaluate("!document.querySelector('[data-r6-fruitveg]')"), true);
check('en-partial', 'progress is 1/5', (await evaluate('document.body.innerText')).includes('Completed entries: 1/5'), true);

// 3 - EN INVALID range
await setInput('fruitVegServings', '16');
check('en-invalid-range', 'state is INVALID', await state() === 'INVALID', await state());
check('en-invalid-range', 'range error shown', (await text('[role=alert]')).includes('outside the accepted form range'), await text('[role=alert]'));
check('en-invalid-range', 'aria-invalid set', await attr('[data-r6-input=fruitVegServings]', 'aria-invalid') === 'true', await attr('[data-r6-input=fruitVegServings]', 'aria-invalid'));

// 4 - EN INVALID decimals
await setInput('fruitVegServings', '6.255');
check('en-invalid-decimals', 'precision error shown', (await text('[role=alert]')).includes('two decimal places'), await text('[role=alert]'));
check('en-invalid-decimals', 'still no result', await evaluate("!document.querySelector('[data-r6-fruitveg]')"), true);

// 5 - EN FULL
await navigate('/en' + ROUTE);
await fillAll();
await shot('tool-071-en-full');
check('en-full', 'state is FULL', await state() === 'FULL', await state());
check('en-full', 'fruit/vegetable echoed as 6', await attr('[data-r6-fruitveg]', 'data-r6-fruitveg') === '6', await attr('[data-r6-fruitveg]', 'data-r6-fruitveg'));
check('en-full', 'coq10 echoed as yes', await attr('[data-r6-coq10]', 'data-r6-coq10') === 'yes', await attr('[data-r6-coq10]', 'data-r6-coq10'));
check('en-full', 'vitamin C/E echoed as no', await attr('[data-r6-vitamin-ce]', 'data-r6-vitamin-ce') === 'no', await attr('[data-r6-vitamin-ce]', 'data-r6-vitamin-ce'));
check('en-full', 'zinc/selenium echoed as yes', await attr('[data-r6-zinc-selenium]', 'data-r6-zinc-selenium') === 'yes', await attr('[data-r6-zinc-selenium]', 'data-r6-zinc-selenium'));
check('en-full', 'high-oxidative echoed as yes', await attr('[data-r6-high-oxidative]', 'data-r6-high-oxidative') === 'yes', await attr('[data-r6-high-oxidative]', 'data-r6-high-oxidative'));
check('en-full', 'export enabled', await evaluate("document.querySelector('[data-r6-action=export]')?.disabled === false"), true);

// 6 - EN clinical N/A
const naFields = ['score', 'tier', 'recommendations', 'warnings', 'clinical'];
for (const field of naFields) {
  check('en-clinical-na', field + ' is NOT_AVAILABLE', await attr('[data-r6-' + field + ']', 'data-r6-' + field) === 'NOT_AVAILABLE', await attr('[data-r6-' + field + ']', 'data-r6-' + field));
}
check('en-clinical-na', 'reference range is NOT_AVAILABLE', await attr('[data-r6-reference]', 'data-r6-reference') === 'NOT_AVAILABLE', await attr('[data-r6-reference]', 'data-r6-reference'));
check('en-clinical-na', 'confidence is NOT_ASSESSED', await attr('[data-r6-confidence]', 'data-r6-confidence') === 'NOT_ASSESSED', await attr('[data-r6-confidence]', 'data-r6-confidence'));
check('en-clinical-na', 'no 0-100 scale text', !(await evaluate('document.body.innerText')).includes('0–100'), true);

// 7 - EN GENIUS structure
check('en-genius', '12 boxes', await evaluate("document.querySelectorAll('[data-r6-box]').length") === 12, await evaluate("document.querySelectorAll('[data-r6-box]').length"));
check('en-genius', '5 core boxes', await evaluate("document.querySelectorAll('[data-core]').length") === 5, await evaluate("document.querySelectorAll('[data-core]').length"));
check('en-genius', 'box order 1..12', await evaluate("[...document.querySelectorAll('[data-r6-box]')].map(b=>b.getAttribute('data-r6-box')).join(',')") === '1,2,3,4,5,6,7,8,9,10,11,12', await evaluate("[...document.querySelectorAll('[data-r6-box]')].map(b=>b.getAttribute('data-r6-box')).join(',')"));

// 8 - EN export
await evaluate("document.querySelector('[data-r6-action=export]').click()");
await sleep(700);
const exportName = 'tool-071-antioxidant-intake-observations.csv';
const exportPath = path.join(DOWNLOADS, exportName);
const exportExists = fs.existsSync(exportPath);
const exportText = exportExists ? fs.readFileSync(exportPath, 'utf8') : '';
check('en-export', 'CSV downloaded', exportExists, exportPath);
check('en-export', 'CSV has 17 rows', exportText.split('\n').filter(Boolean).length === 17, exportText.split('\n').filter(Boolean).length);
check('en-export', 'CSV contains N/A score', exportText.includes('antioxidant_defense_score,NOT_AVAILABLE'), exportText.split('\n')[8] || '');

// 9 - EN no AI
check('en-no-ai', 'no AI explainer button', !(await evaluate('document.body.innerText')).toLowerCase().includes('explain this tool'), true);
check('en-no-ai', 'genius section present', await evaluate("!!document.querySelector('[data-r6-genius]')"), true);

// 10 - network
const sensitivePattern = /daily_fruit_veg_servings|takes_coq10|takes_vitamin_c_e|takes_zinc_selenium|high_oxidative_lifestyle|antioxidant-intake-observation-record-v1/;
const sensitiveRequests = requestLog.filter((request) => sensitivePattern.test(request.url + (request.postData ?? '')));
const healthRequests = requestLog.filter((request) => /supabase|openai|anthropic|groq|health-api/i.test(request.url + (request.postData ?? '')));
check('en-network', 'no observation payload to any API', sensitiveRequests.length === 0, JSON.stringify(sensitiveRequests));
check('en-network', 'no health/AI provider request', healthRequests.length === 0, JSON.stringify(healthRequests));
const externalRequests = requestLog.filter((request) => !request.url.startsWith(BASE) && !request.url.startsWith('data:'));
const externalSensitive = externalRequests.filter((request) => sensitivePattern.test(request.url + (request.postData ?? '')));
check('en-network', 'no observation payload to external origin', externalSensitive.length === 0, JSON.stringify(externalSensitive));
const apiRequests = requestLog.filter((request) => request.url.includes('/api/'));
check('en-network', 'site-shell APIs carry no observation', apiRequests.every((request) => !sensitivePattern.test(request.url + (request.postData ?? ''))), JSON.stringify(apiRequests));

// 11 - EN accessible labels
check('en-a11y', 'one labelled numeric input', await evaluate("document.querySelectorAll('[data-r6-input]').length") === 1, await evaluate("document.querySelectorAll('[data-r6-input]').length"));
check('en-a11y', 'four tri-state groups', await evaluate("document.querySelectorAll('fieldset[data-r6-field]').length") === 4, await evaluate("document.querySelectorAll('fieldset[data-r6-field]').length"));
check('en-a11y', 'input has describedby help', await evaluate("document.querySelector('[data-r6-input=fruitVegServings]').getAttribute('aria-describedby')") === 'tool-071-fruitVegServings-help', await evaluate("document.querySelector('[data-r6-input=fruitVegServings]').getAttribute('aria-describedby')"));

// 12 - AR EMPTY
await navigate('/ar' + ROUTE);
await shot('tool-071-ar-empty');
check('ar-empty', 'Arabic title rendered', (await text('h1')).includes('مدير مضادات الأكسدة'), await text('h1'));
check('ar-empty', 'main dir is rtl', await attr('main', 'dir') === 'rtl', await attr('main', 'dir'));
check('ar-empty', 'state is EMPTY', await state() === 'EMPTY', await state());
check('ar-empty', 'Arabic privacy badge', (await evaluate('document.body.innerText')).includes('سجل محلي فقط'), true);

// 13 - AR FULL
await fillAll();
await shot('tool-071-ar-full');
check('ar-full', 'state is FULL', await state() === 'FULL', await state());
check('ar-full', 'fruit/vegetable echoed', await attr('[data-r6-fruitveg]', 'data-r6-fruitveg') === '6', await attr('[data-r6-fruitveg]', 'data-r6-fruitveg'));
check('ar-full', 'score N/A', await attr('[data-r6-score]', 'data-r6-score') === 'NOT_AVAILABLE', await attr('[data-r6-score]', 'data-r6-score'));
check('ar-full', 'Arabic safety text', (await evaluate('document.body.innerText')).includes('تسجل هذه الصفحة مدخلات مُبلَّغ عنها ذاتياً'), true);
check('ar-full', 'no score scale', !(await evaluate('document.body.innerText')).includes('0–100'), true);

// 14 - AR no overflow (desktop)
check('ar-layout', 'no horizontal overflow', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), true);

// 15 - EN mobile no overflow
await setWindowSize(390, 844);
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
await navigate('/en' + ROUTE);
await fillAll();
await shot('tool-071-en-mobile-full');
check('en-mobile', 'no horizontal overflow at 390px', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), await evaluate('document.documentElement.scrollWidth + " / " + window.innerWidth'));
check('en-mobile', 'state is FULL', await state() === 'FULL', await state());

// 16 - AR mobile no overflow
await navigate('/ar' + ROUTE);
await fillAll();
await shot('tool-071-ar-mobile-full');
check('ar-mobile', 'no horizontal overflow at 390px', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), await evaluate('document.documentElement.scrollWidth + " / " + window.innerWidth'));
check('ar-mobile', 'state is FULL', await state() === 'FULL', await state());

const passed = results.filter((r) => r.pass).length;
const matrix = {
  toolId: 'mrx.tool.071-antioxidant-manager',
  baseUrl: BASE,
  route: ROUTE,
  browser: 'Chrome/158.0.8127.37 headless via CDP',
  viewport: { desktop: '1280x900', mobile: '390x844' },
  scenarios: [...new Set(results.map((r) => r.scenario))],
  scenarioCount: new Set(results.map((r) => r.scenario)).size,
  checks: results.length,
  passed,
  failed: results.length - passed,
  consoleErrors,
  requestCount: requestLog.length,
  apiRequests,
  healthRequests,
  sensitiveRequests,
  externalRequests,
  externalSensitive,
  results,
};
fs.writeFileSync(path.join(OUT, 'artifacts/tool-071-browser-matrix.json'), JSON.stringify(matrix, null, 2) + '\n');
ws.close();
console.log(JSON.stringify({ scenarios: matrix.scenarioCount, checks: matrix.checks, passed, failed: matrix.failed, consoleErrors: consoleErrors.length, healthRequests: healthRequests.length, external: externalRequests.length }));
if (passed !== results.length) process.exit(1);
