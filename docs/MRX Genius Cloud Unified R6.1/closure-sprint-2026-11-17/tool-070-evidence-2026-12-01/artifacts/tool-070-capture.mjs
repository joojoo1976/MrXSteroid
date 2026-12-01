import fs from 'node:fs';
import path from 'node:path';

const BASE = 'http://127.0.0.1:3105';
const ROUTE = '/smarttools/medical-monitoring/tool-070-oxidative-stress-calculator';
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
const events = [];
ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id) {
    const item = pending.get(msg.id);
    if (!item) return;
    pending.delete(msg.id);
    if (msg.error) item.reject(new Error(JSON.stringify(msg.error)));
    else item.resolve(msg.result);
  } else {
    events.push(msg);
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
  await evaluate(`(() => {
    const el = document.querySelector('[data-r6-input="${field}"]');
    if (!el) throw new Error('missing input ${field}');
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(el, '${value}');
    el.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
  await sleep(120);
}
async function clickValue(field, value) {
  await evaluate(`(() => {
    const el = document.querySelector('[data-r6-field="${field}"] [data-r6-value="${value}"]');
    if (!el) throw new Error('missing option ${field}=${value}');
    el.click();
    return true;
  })()`);
  await sleep(120);
}
async function fillAll() {
  await setInput('sleepHours', '7.5');
  await setInput('trainingHours', '6');
  await setInput('androgenDose', '0');
  await setInput('antioxidantServings', '4');
  await clickValue('smoker', 'no');
  await clickValue('highSugarDiet', 'no');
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
  return evaluate(`document.querySelector('${selector}')?.getAttribute('${name}') ?? null`);
}
function text(selector) {
  return evaluate(`document.querySelector('${selector}')?.textContent ?? ''`);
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

// 1 — EN EMPTY
await navigate('/en' + ROUTE);
await shot('tool-070-en-empty');
check('en-empty', 'state is EMPTY', await state() === 'EMPTY', await state());
check('en-empty', 'English title rendered', (await text('h1')).includes('Oxidative Stress Calculator'), await text('h1'));
check('en-empty', 'main dir is ltr', await attr('main', 'dir') === 'ltr', await attr('main', 'dir'));
check('en-empty', 'no result cards', await evaluate("!document.querySelector('[data-r6-sleep]')"), true);
check('en-empty', 'export disabled', await evaluate("document.querySelector('[data-r6-action=export]')?.disabled === true"), true);

// 2 — EN PARTIAL
await setInput('sleepHours', '7.5');
check('en-partial', 'state is PARTIAL', await state() === 'PARTIAL', await state());
check('en-partial', 'no observation rendered', await evaluate("!document.querySelector('[data-r6-sleep]')"), true);
check('en-partial', 'progress is 1/6', (await evaluate('document.body.innerText')).includes('Answered fields: 1/6'), true);

// 3 — EN INVALID range
await setInput('sleepHours', '13');
check('en-invalid-range', 'state is INVALID', await state() === 'INVALID', await state());
check('en-invalid-range', 'range error shown', (await text('[role=alert]')).includes('outside the allowed form range'), await text('[role=alert]'));
check('en-invalid-range', 'aria-invalid set', await attr('[data-r6-input=sleepHours]', 'aria-invalid') === 'true', await attr('[data-r6-input=sleepHours]', 'aria-invalid'));

// 4 — EN INVALID decimals
await setInput('sleepHours', '7.255');
check('en-invalid-decimals', 'precision error shown', (await text('[role=alert]')).includes('two decimal places'), await text('[role=alert]'));
check('en-invalid-decimals', 'still no result', await evaluate("!document.querySelector('[data-r6-sleep]')"), true);

// 5 — EN FULL
await navigate('/en' + ROUTE);
await fillAll();
await shot('tool-070-en-full');
check('en-full', 'state is FULL', await state() === 'FULL', await state());
check('en-full', 'sleep echoed as 7.5', await attr('[data-r6-sleep]', 'data-r6-sleep') === '7.5', await attr('[data-r6-sleep]', 'data-r6-sleep'));
check('en-full', 'training echoed as 6', await attr('[data-r6-training]', 'data-r6-training') === '6', await attr('[data-r6-training]', 'data-r6-training'));
check('en-full', 'androgen echoed as 0', await attr('[data-r6-androgen]', 'data-r6-androgen') === '0', await attr('[data-r6-androgen]', 'data-r6-androgen'));
check('en-full', 'antioxidant echoed as 4', await attr('[data-r6-antioxidant]', 'data-r6-antioxidant') === '4', await attr('[data-r6-antioxidant]', 'data-r6-antioxidant'));
check('en-full', 'smoker echoed as no', await attr('[data-r6-smoker]', 'data-r6-smoker') === 'no', await attr('[data-r6-smoker]', 'data-r6-smoker'));
check('en-full', 'diet echoed as no', await attr('[data-r6-diet]', 'data-r6-diet') === 'no', await attr('[data-r6-diet]', 'data-r6-diet'));
check('en-full', 'export enabled', await evaluate("document.querySelector('[data-r6-action=export]')?.disabled === false"), true);

// 6 — EN clinical N/A
const naFields = ['score', 'tier', 'redox', 'clinical', 'recommendations', 'warnings'];
for (const field of naFields) {
  check('en-clinical-na', field + ' is NOT_AVAILABLE', await attr('[data-r6-' + field + ']', 'data-r6-' + field) === 'NOT_AVAILABLE', await attr('[data-r6-' + field + ']', 'data-r6-' + field));
}
check('en-clinical-na', 'reference range is NOT_AVAILABLE', await attr('[data-r6-reference]', 'data-r6-reference') === 'NOT_AVAILABLE', await attr('[data-r6-reference]', 'data-r6-reference'));
check('en-clinical-na', 'confidence is NOT_ASSESSED', await attr('[data-r6-confidence]', 'data-r6-confidence') === 'NOT_ASSESSED', await attr('[data-r6-confidence]', 'data-r6-confidence'));
check('en-clinical-na', 'no 0-100 scale text', !(await evaluate('document.body.innerText')).includes('0–100'), true);

// 7 — EN GENIUS structure
check('en-genius', '12 boxes', await evaluate("document.querySelectorAll('[data-r6-box]').length") === 12, await evaluate("document.querySelectorAll('[data-r6-box]').length"));
check('en-genius', '5 core boxes', await evaluate("document.querySelectorAll('[data-core]').length") === 5, await evaluate("document.querySelectorAll('[data-core]').length"));
check('en-genius', 'box order 1..12', await evaluate("[...document.querySelectorAll('[data-r6-box]')].map(b=>b.getAttribute('data-r6-box')).join(',')") === '1,2,3,4,5,6,7,8,9,10,11,12', await evaluate("[...document.querySelectorAll('[data-r6-box]')].map(b=>b.getAttribute('data-r6-box')).join(',')"));

// 8 — EN export
await evaluate("document.querySelector('[data-r6-action=export]').click()");
await sleep(700);
const exportName = 'tool-070-oxidative-stress-observations.csv';
const exportPath = path.join(DOWNLOADS, exportName);
const exportExists = fs.existsSync(exportPath);
const exportText = exportExists ? fs.readFileSync(exportPath, 'utf8') : '';
check('en-export', 'CSV downloaded', exportExists, exportPath);
check('en-export', 'CSV has 19 rows', exportText.split('\n').filter(Boolean).length === 19, exportText.split('\n').filter(Boolean).length);
check('en-export', 'CSV contains N/A score', exportText.includes('oxidative_burden_score,NOT_AVAILABLE'), exportText.split('\n')[10] || '');

// 9 — EN no AI
check('en-no-ai', 'no AI explainer button', !(await evaluate('document.body.innerText')).toLowerCase().includes('explain this tool'), true);
check('en-no-ai', 'genius section present', await evaluate("!!document.querySelector('[data-r6-genius]')"), true);

// 10 — network
const sensitivePattern = /sleep_hours_night|hard_training_hours_week|androgen_dose_mg_week|antioxidant_rich_servings_day|smoker_or_vaper|high_sugar_ultraprocessed_diet/;
const sensitiveRequests = requestLog.filter((request) => sensitivePattern.test(request.url + (request.postData ?? '')));
const healthRequests = requestLog.filter((request) => /supabase|openai|anthropic|groq|health-api/i.test(request.url + (request.postData ?? '')));
check('en-network', 'no observation payload to any API', sensitiveRequests.length === 0, JSON.stringify(sensitiveRequests));
check('en-network', 'no health/AI provider request', healthRequests.length === 0, JSON.stringify(healthRequests));
const externalRequests = requestLog.filter((request) => !request.url.startsWith(BASE) && !request.url.startsWith('data:'));
const externalSensitive = externalRequests.filter((request) => sensitivePattern.test(request.url + (request.postData ?? '')));
check('en-network', 'no observation payload to external origin', externalSensitive.length === 0, JSON.stringify(externalSensitive));
const apiRequests = requestLog.filter((request) => request.url.includes('/api/'));
check('en-network', 'site-shell APIs carry no observation', apiRequests.every((request) => !sensitivePattern.test(request.url + (request.postData ?? ''))), JSON.stringify(apiRequests));

// 11 — EN accessible labels
check('en-a11y', 'six labelled numeric inputs', await evaluate("document.querySelectorAll('[data-r6-input]').length") === 4, await evaluate("document.querySelectorAll('[data-r6-input]').length"));
check('en-a11y', 'two tri-state groups', await evaluate("document.querySelectorAll('fieldset[data-r6-field]').length") === 2, await evaluate("document.querySelectorAll('fieldset[data-r6-field]').length"));
check('en-a11y', 'inputs have describedby help', await evaluate("document.querySelector('[data-r6-input=sleepHours]').getAttribute('aria-describedby')") === 'tool-070-sleepHours-help', await evaluate("document.querySelector('[data-r6-input=sleepHours]').getAttribute('aria-describedby')"));

// 12 — AR EMPTY
await navigate('/ar' + ROUTE);
await shot('tool-070-ar-empty');
check('ar-empty', 'Arabic title rendered', (await text('h1')).includes('حاسبة الإجهاد التأكسدي'), await text('h1'));
check('ar-empty', 'main dir is rtl', await attr('main', 'dir') === 'rtl', await attr('main', 'dir'));
check('ar-empty', 'state is EMPTY', await state() === 'EMPTY', await state());
check('ar-empty', 'Arabic privacy badge', (await evaluate('document.body.innerText')).includes('سجل محلي فقط'), true);

// 13 — AR FULL
await fillAll();
await shot('tool-070-ar-full');
check('ar-full', 'state is FULL', await state() === 'FULL', await state());
check('ar-full', 'sleep echoed', await attr('[data-r6-sleep]', 'data-r6-sleep') === '7.5', await attr('[data-r6-sleep]', 'data-r6-sleep'));
check('ar-full', 'score N/A', await attr('[data-r6-score]', 'data-r6-score') === 'NOT_AVAILABLE', await attr('[data-r6-score]', 'data-r6-score'));
check('ar-full', 'Arabic safety text', (await evaluate('document.body.innerText')).includes('هذا سجل مُبلَّغ عنه ذاتيًا'), true);
check('ar-full', 'no score scale', !(await evaluate('document.body.innerText')).includes('0–100'), true);

// 14 — AR no overflow (desktop)
check('ar-layout', 'no horizontal overflow', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), true);

// 15 — EN mobile no overflow
await setWindowSize(390, 844);
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
await navigate('/en' + ROUTE);
await fillAll();
await shot('tool-070-en-mobile-full');
check('en-mobile', 'no horizontal overflow at 390px', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), await evaluate('document.documentElement.scrollWidth + " / " + window.innerWidth'));
check('en-mobile', 'state is FULL', await state() === 'FULL', await state());

// 16 — AR mobile no overflow
await navigate('/ar' + ROUTE);
await fillAll();
await shot('tool-070-ar-mobile-full');
check('ar-mobile', 'no horizontal overflow at 390px', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), await evaluate('document.documentElement.scrollWidth + " / " + window.innerWidth'));

const passed = results.filter((r) => r.pass).length;
const matrix = {
  toolId: 'mrx.tool.070-oxidative-stress-calculator',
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
fs.writeFileSync(path.join(OUT, 'tool-070-browser-matrix.json'), JSON.stringify(matrix, null, 2) + '\n');
ws.close();
console.log(JSON.stringify({ scenarios: matrix.scenarioCount, checks: matrix.checks, passed, failed: matrix.failed, consoleErrors: consoleErrors.length, healthRequests: healthRequests.length, external: externalRequests.length }));
if (passed !== results.length) process.exit(1);
