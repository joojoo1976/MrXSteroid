import fs from 'node:fs';
import path from 'node:path';

const BASE = 'http://127.0.0.1:3474';
const ROUTE = '/smarttools/medical-monitoring/tool-074-blood-pressure-tracker';
const OUT = process.argv[2];
const SHOTS = path.join(OUT, 'screenshots');
const DOWNLOADS = path.join(OUT, 'downloads');
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(DOWNLOADS, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const targets = await fetch('http://127.0.0.1:9225/json/list').then((r) => r.json());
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
const requestLog = [];
const consoleErrors = [];
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.method === 'Network.requestWillBeSent') {
    requestLog.push({ url: msg.params.request.url, method: msg.params.request.method, postData: msg.params.request.postData ?? null });
  }
  if (msg.method === 'Runtime.exceptionThrown') consoleErrors.push(msg.params.exceptionDetails.text);
});
async function navigate(route) {
  requestLog.length = 0;
  consoleErrors.length = 0;
  await send('Page.navigate', { url: BASE + route + '?capture=' + Date.now() });
  await waitFor("document.readyState === 'complete' && !!document.querySelector('[data-r6-state]')");
  await sleep(350);
}
async function setInput(field, value) {
  await evaluate("(() => { const el = document.querySelector('[data-r6-input=\"" + field + "\"]'); if (!el) throw new Error('missing input'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(el, '" + value + "'); el.dispatchEvent(new Event('input', { bubbles: true })); return true; })()");
  await sleep(160);
}
async function fill(sbp, dbp) {
  await setInput('systolic', sbp);
  await setInput('diastolic', dbp);
  await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'FULL'");
}
async function setViewport(width, height) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 });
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
const state = () => evaluate("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') || null");
const attr = (selector, name) => evaluate("document.querySelector('" + selector + "')?.getAttribute('" + name + "') ?? null");
const text = (selector) => evaluate("document.querySelector('" + selector + "')?.textContent ?? ''");
const body = () => evaluate('document.body.innerText');
const results = [];
function check(scenario, name, pass, actual) { results.push({ scenario, name, pass: Boolean(pass), actual }); }

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DOWNLOADS, eventsEnabled: true });
await setViewport(1440, 900);

await navigate('/en' + ROUTE);
await shot('tool-074-en-empty');
check('en-empty', 'state is EMPTY', await state() === 'EMPTY', await state());
check('en-empty', 'English title rendered', (await text('h1')).includes('Blood Pressure Tracker'), await text('h1'));
check('en-empty', 'tool dir is ltr', await attr('section[data-r6-tool]', 'dir') === 'ltr', await attr('section[data-r6-tool]', 'dir'));
check('en-empty', 'no result card', await evaluate("!document.querySelector('[data-r6-result]')"), true);
check('en-empty', 'systolic blank, not 120', await evaluate("document.querySelector('[data-r6-input=systolic]').value === ''"), true);
check('en-empty', 'diastolic blank, not 80', await evaluate("document.querySelector('[data-r6-input=diastolic]').value === ''"), true);
check('en-empty', 'export disabled before a reading', await evaluate("document.querySelector('[data-r6-action=export]') === null"), true);

await setInput('systolic', '120');
check('en-partial', 'state is PARTIAL', await state() === 'PARTIAL', await state());
check('en-partial', 'no result rendered', await evaluate("!document.querySelector('[data-r6-result]')"), true);

await setInput('diastolic', '130');
check('en-invalid', 'state is INVALID', await state() === 'INVALID', await state());
check('en-invalid', 'relationship error shown', (await text('[role=alert]')).includes('Systolic must be greater than diastolic'), await text('[role=alert]'));
check('en-invalid', 'aria-invalid set', await attr('[data-r6-input=systolic]', 'aria-invalid') === 'true', await attr('[data-r6-input=systolic]', 'aria-invalid'));

await navigate('/en' + ROUTE);
await fill('115', '75');
await shot('tool-074-en-normal');
check('en-normal', 'state is FULL', await state() === 'FULL', await state());
check('en-normal', 'category is normal', await attr('[data-r6-category]', 'data-r6-category') === 'normal', await attr('[data-r6-category]', 'data-r6-category'));
check('en-normal', 'MAP is 88.3', (await text('[data-r6-map]')).includes('88.3'), await text('[data-r6-map]'));
check('en-normal', 'pulse pressure is 40', (await text('[data-r6-pp]')).includes('40'), await text('[data-r6-pp]'));
check('en-normal', 'diagnosis N/A', await attr('[data-r6-na=diagnosis]', 'data-r6-value') === 'NOT_AVAILABLE', await attr('[data-r6-na=diagnosis]', 'data-r6-value'));
check('en-normal', 'clinical N/A', await attr('[data-r6-na=clinical_assessment]', 'data-r6-value') === 'NOT_AVAILABLE', await attr('[data-r6-na=clinical_assessment]', 'data-r6-value'));
check('en-normal', 'emergency N/A', await attr('[data-r6-na=emergency_determination]', 'data-r6-value') === 'NOT_AVAILABLE', await attr('[data-r6-na=emergency_determination]', 'data-r6-value'));
check('en-normal', 'export enabled', await evaluate("document.querySelector('[data-r6-action=export]')?.disabled === false"), true);
check('en-normal', 'no horizontal overflow at 1440px', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), await evaluate('document.documentElement.scrollWidth + " / " + window.innerWidth'));

await navigate('/en' + ROUTE);
await fill('181', '121');
await shot('tool-074-en-severe');
check('en-severe', 'category is severe-range', await attr('[data-r6-category]', 'data-r6-category') === 'severe-range', await attr('[data-r6-category]', 'data-r6-category'));
const guidance = await text('[data-r6-guidance="severe-range"]');
check('en-severe', 'repeat after at least one minute', guidance.includes('wait at least one minute and repeat'), guidance.slice(0, 120));
check('en-severe', 'symptom-dependent emergency advice', guidance.includes('call local emergency services now'), guidance.slice(-160));
check('en-severe', 'does not claim emergency', guidance.includes('does not assess symptoms or determine an emergency'), true);
check('en-severe', 'source link present', (await text('a[href*="heart.org"]')).includes('American Heart Association'), await text('a[href*="heart.org"]'));
check('en-severe', 'no false emergency finding heading', !(await body()).includes('Hypertensive emergency confirmed'), true);

check('en-genius', '12 boxes', await evaluate("document.querySelectorAll('[data-r6-box]').length") === 12, await evaluate("document.querySelectorAll('[data-r6-box]').length"));
check('en-genius', '5 core boxes', await evaluate("document.querySelectorAll('[data-core]').length") === 5, await evaluate("document.querySelectorAll('[data-core]').length"));
check('en-genius', 'box order 1..12', await evaluate("[...document.querySelectorAll('[data-r6-box]')].map(b=>b.getAttribute('data-r6-box')).join(',')") === '1,2,3,4,5,6,7,8,9,10,11,12', await evaluate("[...document.querySelectorAll('[data-r6-box]')].map(b=>b.getAttribute('data-r6-box')).join(',')"));

await evaluate("(() => { window.__tool074Csv = null; const original = URL.createObjectURL; URL.createObjectURL = (blob) => { blob.text().then((t) => { window.__tool074Csv = t; }); return original(blob); }; document.querySelector('[data-r6-action=export]').click(); return true; })()");
await waitFor('typeof window.__tool074Csv === "string"', 10000);
const capturedCsv = await evaluate('window.__tool074Csv');
fs.writeFileSync(path.join(DOWNLOADS, 'tool-074-blood-pressure-reading.csv'), capturedCsv);
const lines = capturedCsv.split(String.fromCharCode(10)).filter(Boolean);
check('en-export', 'CSV has 16 rows', lines.length === 16, lines.length);
check('en-export', 'CSV contains exact reading', capturedCsv.includes('systolic_mmhg,181') && capturedCsv.includes('diastolic_mmhg,121'), capturedCsv.split(String.fromCharCode(10)).slice(0, 4).join(' | '));
check('en-export', 'CSV diagnosis N/A', capturedCsv.includes('diagnosis,NOT_AVAILABLE'), true);

const sensitivePattern = /systolic_mmhg|diastolic_mmhg|blood-pressure-reading-v1/i;
const sensitiveRequests = requestLog.filter((request) => sensitivePattern.test(request.url + (request.postData ?? '')));
const healthRequests = requestLog.filter((request) => /supabase|openai|anthropic|groq|health-api/i.test(request.url + (request.postData ?? '')));
check('en-network', 'no reading payload to any API', sensitiveRequests.length === 0, JSON.stringify(sensitiveRequests));
check('en-network', 'no health/AI provider request', healthRequests.length === 0, JSON.stringify(healthRequests));

check('en-privacy', 'no history UI', await evaluate("document.querySelectorAll('[data-r6-history], a[href*=\"history\"]').length === 0"), true);
check('en-privacy', 'no AI explainer', await evaluate("document.querySelectorAll('[data-r6-ai], button[aria-label*=\"AI\"]').length === 0"), true);
check('en-privacy', 'no auto-draft or dashboard controls', await evaluate("document.querySelectorAll('[data-r6-action=save],[data-r6-action=clear]').length === 0"), true);

await setViewport(390, 844);
await navigate('/en' + ROUTE);
await fill('181', '121');
await shot('tool-074-en-mobile-full');
check('en-mobile', 'no horizontal overflow at 390px', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), await evaluate('document.documentElement.scrollWidth + " / " + window.innerWidth'));
check('en-mobile', 'state is FULL', await state() === 'FULL', await state());

await setViewport(1440, 900);
await navigate('/ar' + ROUTE);
await shot('tool-074-ar-empty');
check('ar-empty', 'Arabic title rendered', (await text('h1')).includes('متتبع ضغط الدم'), await text('h1'));
check('ar-empty', 'tool dir is rtl', await attr('section[data-r6-tool]', 'dir') === 'rtl', await attr('section[data-r6-tool]', 'dir'));
check('ar-empty', 'state is EMPTY', await state() === 'EMPTY', await state());
check('ar-empty', 'Arabic source label present', (await body()).includes('جمعية القلب الأمريكية'), true);

await fill('181', '121');
await shot('tool-074-ar-severe');
check('ar-severe', 'state is FULL', await state() === 'FULL', await state());
check('ar-severe', 'Arabic severe category', (await body()).includes('نطاق شديد الارتفاع'), true);
check('ar-severe', 'Arabic repeat guidance', (await body()).includes('انتظر دقيقة على الأقل ثم أعد القياس'), true);
check('ar-severe', 'Arabic N/A', (await body()).includes('NOT_AVAILABLE'), true);
check('ar-severe', 'no horizontal overflow at 1440px', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), await evaluate('document.documentElement.scrollWidth + " / " + window.innerWidth'));

await setViewport(390, 844);
await navigate('/ar' + ROUTE);
await fill('181', '121');
await shot('tool-074-ar-mobile-full');
check('ar-mobile', 'no horizontal overflow at 390px', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), await evaluate('document.documentElement.scrollWidth + " / " + window.innerWidth'));
check('ar-mobile', 'state is FULL', await state() === 'FULL', await state());

const passed = results.filter((r) => r.pass).length;
const matrix = {
  toolId: 'mrx.tool.074-blood-pressure-tracker',
  baseUrl: BASE,
  route: ROUTE,
  browser: 'Chrome headless via CDP',
  viewport: { desktop: '1440x900', mobile: '390x844' },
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
  results,
};
fs.writeFileSync(path.join(OUT, 'artifacts/tool-074-browser-matrix.json'), JSON.stringify(matrix, null, 2) + String.fromCharCode(10));
ws.close();
console.log(JSON.stringify({ scenarios: matrix.scenarioCount, checks: matrix.checks, passed, failed: matrix.failed, consoleErrors: consoleErrors.length, healthRequests: healthRequests.length }));
if (passed !== results.length) process.exit(1);