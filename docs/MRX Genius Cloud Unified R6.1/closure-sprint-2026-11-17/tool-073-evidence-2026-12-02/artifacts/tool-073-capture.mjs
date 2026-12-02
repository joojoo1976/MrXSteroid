import fs from 'node:fs';
import path from 'node:path';

const BASE = 'http://127.0.0.1:3473';
const ROUTE = '/smarttools/medical-monitoring/tool-073-immune-system-optimizer';
const OUT = process.argv[2];
const SHOTS = path.join(OUT, 'screenshots');
const DOWNLOADS = path.join(OUT, 'downloads');
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(DOWNLOADS, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const targets = await fetch('http://127.0.0.1:9224/json/list').then((r) => r.json());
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
async function waitFor(expression, timeout = 20000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await evaluate(expression)) return true;
    await sleep(100);
  }
  throw new Error('timeout waiting for ' + expression);
}
async function navigate(route) {
  requests.length = 0;
  requestLog.length = 0;
  consoleErrors.length = 0;
  await send('Page.navigate', { url: BASE + route + '?capture=' + Date.now() });
  await waitFor("document.readyState === 'complete' && !!document.querySelector('[data-r6-state]')");
  await sleep(400);
}
async function setInput(field, value) {
  await evaluate("(() => { const el = document.querySelector('[data-r6-input=\"" + field + "\"]'); if (!el) throw new Error('missing input'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(el, '" + value + "'); el.dispatchEvent(new Event('input', { bubbles: true })); return true; })()");
  await sleep(140);
}
async function clickValue(field, value) {
  await evaluate("(() => { const el = document.querySelector('[data-r6-field=\"" + field + "\"] [data-r6-value=\"" + value + "\"]'); if (!el) throw new Error('missing option'); el.click(); return true; })()");
  await sleep(140);
}
async function fillAll() {
  await setInput('sleepHours', '7.5');
  await clickValue('strain', 'hard');
  await clickValue('recurrentInfections', 'no');
  await clickValue('zincVitaminC', 'yes');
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
function state() { return evaluate("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') || null"); }
function attr(selector, name) { return evaluate("document.querySelector('" + selector + "')?.getAttribute('" + name + "') ?? null"); }
function text(selector) { return evaluate("document.querySelector('" + selector + "')?.textContent ?? ''"); }
const results = [];
function check(scenario, name, pass, actual) { results.push({ scenario, name, pass: Boolean(pass), actual }); }

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DOWNLOADS, eventsEnabled: true });
await setWindowSize(1280, 900);
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
try { await send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: DOWNLOADS }); }
catch { await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DOWNLOADS }); }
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

await navigate('/en' + ROUTE);
await shot('tool-073-en-empty');
check('en-empty', 'state is EMPTY', await state() === 'EMPTY', await state());
check('en-empty', 'English title rendered', (await text('h1')).includes('Immune System Optimizer'), await text('h1'));
check('en-empty', 'main dir is ltr', await attr('main', 'dir') === 'ltr', await attr('main', 'dir'));
check('en-empty', 'no result card', await evaluate("!document.querySelector('[data-r6-sleep]')"), true);
check('en-empty', 'export disabled', await evaluate("document.querySelector('[data-r6-action=export]')?.disabled === true"), true);
check('en-empty', 'vitamin D is blank, not defaulted', await evaluate("document.querySelector('[data-r6-input=vitaminD]').value === ''"), true);

await setInput('sleepHours', '7.5');
check('en-partial', 'state is PARTIAL', await state() === 'PARTIAL', await state());
check('en-partial', 'no observation rendered', await evaluate("!document.querySelector('[data-r6-sleep]')"), true);
check('en-partial', 'progress is 1/5', (await evaluate('document.body.innerText')).includes('Completed entries: 1/5'), true);

await setInput('sleepHours', '2');
check('en-invalid-range', 'state is INVALID', await state() === 'INVALID', await state());
check('en-invalid-range', 'range error shown', (await text('[role=alert]')).includes('outside the range this record accepts'), await text('[role=alert]'));
check('en-invalid-range', 'aria-invalid set', await attr('[data-r6-input=sleepHours]', 'aria-invalid') === 'true', await attr('[data-r6-input=sleepHours]', 'aria-invalid'));

await setInput('sleepHours', '7.55');
check('en-invalid-decimals', 'precision error shown', (await text('[role=alert]')).includes('one decimal place'), await text('[role=alert]'));
check('en-invalid-decimals', 'still no result', await evaluate("!document.querySelector('[data-r6-sleep]')"), true);

await navigate('/en' + ROUTE);
await fillAll();
await shot('tool-073-en-full');
check('en-full', 'state is FULL', await state() === 'FULL', await state());
check('en-full', 'sleep echoed as 7.5', await attr('[data-r6-sleep]', 'data-r6-sleep') === '7.5', await attr('[data-r6-sleep]', 'data-r6-sleep'));
check('en-full', 'strain echoed as hard', await attr('[data-r6-strain]', 'data-r6-strain') === 'hard', await attr('[data-r6-strain]', 'data-r6-strain'));
check('en-full', 'infections echoed as no', await attr('[data-r6-infections]', 'data-r6-infections') === 'no', await attr('[data-r6-infections]', 'data-r6-infections'));
check('en-full', 'zinc echoed as yes', await attr('[data-r6-zinc]', 'data-r6-zinc') === 'yes', await attr('[data-r6-zinc]', 'data-r6-zinc'));
check('en-full', 'optional vitamin D is NOT_PROVIDED', await attr('[data-r6-vitamin-d]', 'data-r6-vitamin-d') === 'NOT_PROVIDED', await attr('[data-r6-vitamin-d]', 'data-r6-vitamin-d'));
check('en-full', 'export enabled', await evaluate("document.querySelector('[data-r6-action=export]')?.disabled === false"), true);

for (const field of ['score', 'band', 'vitamin-d-context', 'priorities', 'warnings', 'clinical']) {
  check('en-clinical-na', field + ' is NOT_AVAILABLE', await attr('[data-r6-' + field + ']', 'data-r6-' + field) === 'NOT_AVAILABLE', await attr('[data-r6-' + field + ']', 'data-r6-' + field));
}
check('en-clinical-na', 'reference range is NOT_AVAILABLE', await attr('[data-r6-reference]', 'data-r6-reference') === 'NOT_AVAILABLE', await attr('[data-r6-reference]', 'data-r6-reference'));
check('en-clinical-na', 'confidence is NOT_ASSESSED', await attr('[data-r6-confidence]', 'data-r6-confidence') === 'NOT_ASSESSED', await attr('[data-r6-confidence]', 'data-r6-confidence'));
check('en-clinical-na', 'no 80/100 scale text', !(await evaluate('document.body.innerText')).includes('80/100'), true);
check('en-clinical-na', 'no robust-resilience text', !(await evaluate('document.body.innerText')).toLowerCase().includes('robust-resilience'), true);

check('en-genius', '12 boxes', await evaluate("document.querySelectorAll('[data-r6-box]').length") === 12, await evaluate("document.querySelectorAll('[data-r6-box]').length"));
check('en-genius', '5 core boxes', await evaluate("document.querySelectorAll('[data-core]').length") === 5, await evaluate("document.querySelectorAll('[data-core]').length"));
check('en-genius', 'box order 1..12', await evaluate("[...document.querySelectorAll('[data-r6-box]')].map(b=>b.getAttribute('data-r6-box')).join(',') ") === '1,2,3,4,5,6,7,8,9,10,11,12', await evaluate("[...document.querySelectorAll('[data-r6-box]')].map(b=>b.getAttribute('data-r6-box')).join(',') "));

await evaluate("(() => { window.__tool073Csv = null; const original = URL.createObjectURL; URL.createObjectURL = (blob) => { blob.text().then((t) => { window.__tool073Csv = t; }); return original(blob); }; document.querySelector('[data-r6-action=export]').click(); return true; })()");
await waitFor('typeof window.__tool073Csv === "string"', 10000);
const capturedCsv = await evaluate('window.__tool073Csv');
fs.writeFileSync(path.join(DOWNLOADS, 'tool-073-immune-observations.csv'), capturedCsv);
await sleep(1500);
const exportName = 'tool-073-immune-observations.csv';
const exportPath = path.join(DOWNLOADS, exportName);
const exportExists = fs.existsSync(exportPath);
const exportText = exportExists ? fs.readFileSync(exportPath, 'utf8') : '';
check('en-export', 'CSV downloaded', exportExists, exportPath);
check('en-export', 'CSV has 18 entries', exportText.split(String.fromCharCode(10)).filter(Boolean).length === 18, exportText.split(String.fromCharCode(10)).filter(Boolean).length);
check('en-export', 'CSV contains N/A score', exportText.includes('immune_resilience_score,NOT_AVAILABLE'), exportText.split(String.fromCharCode(10))[8] || '');

check('en-no-ai', 'no AI explainer button', !(await evaluate('document.body.innerText')).toLowerCase().includes('explain this tool'), true);
check('en-no-ai', 'genius section present', await evaluate("!!document.querySelector('[data-r6-genius]')"), true);

const sensitivePattern = /vitamin_d_ng_ml|sleep_hours_average|training_strain_level|recurrent_upper_respiratory_infections|takes_zinc_vitamin_c|immune-observation-record-v1/i;
const sensitiveRequests = requestLog.filter((request) => sensitivePattern.test(request.url + (request.postData ?? '')));
const healthRequests = requestLog.filter((request) => /supabase|openai|anthropic|groq|health-api/i.test(request.url + (request.postData ?? '')));
check('en-network', 'no observation payload to any API', sensitiveRequests.length === 0, JSON.stringify(sensitiveRequests));
check('en-network', 'no health/AI provider request', healthRequests.length === 0, JSON.stringify(healthRequests));
const externalRequests = requestLog.filter((request) => !request.url.startsWith(BASE) && !request.url.startsWith('data:'));
const externalSensitive = externalRequests.filter((request) => sensitivePattern.test(request.url + (request.postData ?? '')));
check('en-network', 'no observation payload to external origin', externalSensitive.length === 0, JSON.stringify(externalSensitive));

check('en-a11y', 'two labelled numeric inputs', await evaluate("document.querySelectorAll('[data-r6-input]').length") === 2, await evaluate("document.querySelectorAll('[data-r6-input]').length"));
check('en-a11y', 'three fieldsets', await evaluate("document.querySelectorAll('fieldset[data-r6-field]').length") === 3, await evaluate("document.querySelectorAll('fieldset[data-r6-field]').length"));
check('en-a11y', 'input has describedby help', await attr('[data-r6-input=sleepHours]', 'aria-describedby') === 'tool-073-sleepHours-help', await attr('[data-r6-input=sleepHours]', 'aria-describedby'));

await navigate('/ar' + ROUTE);
await shot('tool-073-ar-empty');
check('ar-empty', 'Arabic title rendered', (await text('h1')).includes('محسّن المناعة'), await text('h1'));
check('ar-empty', 'main dir is rtl', await attr('main', 'dir') === 'rtl', await attr('main', 'dir'));
check('ar-empty', 'state is EMPTY', await state() === 'EMPTY', await state());
check('ar-empty', 'Arabic privacy badge', (await evaluate('document.body.innerText')).includes('يعمل في متصفحك'), true);

await fillAll();
await shot('tool-073-ar-full');
check('ar-full', 'state is FULL', await state() === 'FULL', await state());
check('ar-full', 'sleep echoed', await attr('[data-r6-sleep]', 'data-r6-sleep') === '7.5', await attr('[data-r6-sleep]', 'data-r6-sleep'));
check('ar-full', 'score N/A', await attr('[data-r6-score]', 'data-r6-score') === 'NOT_AVAILABLE', await attr('[data-r6-score]', 'data-r6-score'));
check('ar-full', 'Arabic N/A text', (await evaluate('document.body.innerText')).includes('NOT_AVAILABLE'), true);
check('ar-full', 'no score scale', !(await evaluate('document.body.innerText')).includes('80/100'), true);
check('ar-layout', 'no horizontal overflow', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), true);

await setWindowSize(390, 844);
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
await navigate('/en' + ROUTE);
await fillAll();
await shot('tool-073-en-mobile-full');
check('en-mobile', 'no horizontal overflow at 390px', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), await evaluate('document.documentElement.scrollWidth + " / " + window.innerWidth'));
check('en-mobile', 'state is FULL', await state() === 'FULL', await state());

await navigate('/ar' + ROUTE);
await fillAll();
await shot('tool-073-ar-mobile-full');
check('ar-mobile', 'no horizontal overflow at 390px', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), await evaluate('document.documentElement.scrollWidth + " / " + window.innerWidth'));
check('ar-mobile', 'state is FULL', await state() === 'FULL', await state());

const passed = results.filter((r) => r.pass).length;
const matrix = {
  toolId: 'mrx.tool.073-immune-system-optimizer',
  baseUrl: BASE,
  route: ROUTE,
  browser: 'Chrome headless via CDP',
  viewport: { desktop: '1280x900', mobile: '390x844' },
  scenarios: [...new Set(results.map((r) => r.scenario))],
  scenarioCount: new Set(results.map((r) => r.scenario)).size,
  checks: results.length,
  passed,
  failed: results.length - passed,
  consoleErrors,
  requestCount: requestLog.length,
  apiRequests: requestLog.filter((r) => r.url.includes('/api/')),
  healthRequests,
  sensitiveRequests,
  externalRequests,
  externalSensitive,
  results,
};
fs.writeFileSync(path.join(OUT, 'artifacts/tool-073-browser-matrix.json'), JSON.stringify(matrix, null, 2) + String.fromCharCode(10));
ws.close();
console.log(JSON.stringify({ scenarios: matrix.scenarioCount, checks: matrix.checks, passed, failed: matrix.failed, consoleErrors: consoleErrors.length, healthRequests: healthRequests.length, external: externalRequests.length }));
if (passed !== results.length) process.exit(1);
