import fs from 'node:fs';
import path from 'node:path';

const BASE = 'http://127.0.0.1:3015';
const ROUTE = '/smarttools/medical-monitoring/tool-075-arterial-health-manager';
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
  await sleep(400);
}
async function setInput(field, value) {
  await evaluate("(() => { const el = document.querySelector('[data-r6-input=\"" + field + "\"]'); if (!el) throw new Error('missing input ' + '" + field + "'); if (el.tagName === 'SELECT') { const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; setter.call(el, '" + value + "'); el.dispatchEvent(new Event('change', { bubbles: true })); } else { const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(el, '" + value + "'); el.dispatchEvent(new Event('input', { bubbles: true })); } return true; })()");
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
  const height = Math.min(await evaluate('document.documentElement.scrollHeight'), 12000);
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
await shot('tool-075-en-empty');
check('en-empty', 'state is EMPTY', await state() === 'EMPTY', await state());
check('en-empty', 'English title rendered', (await text('h1')).includes('Arterial Health Manager'), await text('h1'));
check('en-empty', 'tool dir is ltr', await attr('section[data-r6-tool]', 'dir') === 'ltr', await attr('section[data-r6-tool]', 'dir'));
check('en-empty', 'no result card', await evaluate("!document.querySelector('[data-r6-result]')"), true);
check('en-empty', 'systolic blank, not 120', await evaluate("document.querySelector('[data-r6-input=systolic]').value === ''"), true);
check('en-empty', 'diastolic blank, not 78', await evaluate("document.querySelector('[data-r6-input=diastolic]').value === ''"), true);
check('en-empty', 'seven inputs, no hidden defaults', await evaluate("document.querySelectorAll('[data-r6-input]').length") === 7, await evaluate("document.querySelectorAll('[data-r6-input]').length"));
check('en-empty', 'export hidden before a reading', await evaluate("document.querySelector('[data-r6-action=export]') === null"), true);

await setInput('systolic', '120');
check('en-partial', 'state is PARTIAL', await state() === 'PARTIAL', await state());
check('en-partial', 'no result rendered', await evaluate("!document.querySelector('[data-r6-result]')"), true);
check('en-partial', 'diastolic still blank', await evaluate("document.querySelector('[data-r6-input=diastolic]').value === ''"), true);

await setInput('systolic', '100');
await setInput('diastolic', '110');
check('en-invalid', 'state is INVALID', await state() === 'INVALID', await state());
check('en-invalid', 'relationship error shown', (await text('[role=alert]')).includes('Systolic must be greater than diastolic'), await text('[role=alert]'));
check('en-invalid', 'aria-invalid set', await attr('[data-r6-input=systolic]', 'aria-invalid') === 'true', await attr('[data-r6-input=systolic]', 'aria-invalid'));
await shot('tool-075-en-invalid');

await navigate('/en' + ROUTE);
await fill('115', '75');
await shot('tool-075-en-normal');
check('en-normal', 'state is FULL', await state() === 'FULL', await state());
check('en-normal', 'category is normal', await attr('[data-r6-category]', 'data-r6-category') === 'normal', await attr('[data-r6-category]', 'data-r6-category'));
check('en-normal', 'MAP is 88.3', (await text('[data-r6-map]')).includes('88.3'), await text('[data-r6-map]'));
check('en-normal', 'pulse pressure is 40', (await text('[data-r6-pp]')).includes('40'), await text('[data-r6-pp]'));
check('en-normal', 'six N/A panels', await evaluate("document.querySelectorAll('[data-r6-na]').length") === 6, await evaluate("document.querySelectorAll('[data-r6-na]').length"));
for (const code of ['arterial_risk_score', 'stiffness_risk_band', 'lipid_interpretation', 'diagnosis', 'clinical_assessment', 'emergency_determination']) {
  check('en-normal', 'N/A ' + code, await attr('[data-r6-na=' + code + ']', 'data-r6-value') === 'NOT_AVAILABLE', await attr('[data-r6-na=' + code + ']', 'data-r6-value'));
}
check('en-normal', 'lipid ratio not available', (await text('[data-r6-ratio=tc_hdl]')).includes('Not available'), await text('[data-r6-ratio=tc_hdl]'));
check('en-normal', 'export enabled', await evaluate("document.querySelector('[data-r6-action=export]')?.disabled === false"), true);
check('en-normal', 'no horizontal overflow at 1440px', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), await evaluate('document.documentElement.scrollWidth + " / " + window.innerWidth'));

await evaluate("(() => { window.__tool075Csv = null; const original = URL.createObjectURL; URL.createObjectURL = (blob) => { blob.text().then((t) => { window.__tool075Csv = t; }); return original(blob); }; document.querySelector('[data-r6-action=export]').click(); return true; })()");
await waitFor('typeof window.__tool075Csv === "string"', 10000);
const capturedCsv = await evaluate('window.__tool075Csv');
fs.writeFileSync(path.join(DOWNLOADS, 'tool-075-arterial-health-reading.csv'), capturedCsv);
const lines = capturedCsv.split(String.fromCharCode(10)).filter(Boolean);
check('en-export', 'CSV has 25 rows', lines.length === 25, lines.length);
check('en-export', 'CSV contains exact reading', capturedCsv.includes('systolic_mmhg,115') && capturedCsv.includes('diastolic_mmhg,75'), capturedCsv.split(String.fromCharCode(10)).slice(0, 4).join(' | '));
check('en-export', 'CSV score N/A', capturedCsv.includes('arterial_risk_score,NOT_AVAILABLE'), true);
check('en-export', 'CSV stiffness N/A', capturedCsv.includes('stiffness_risk_band,NOT_AVAILABLE'), true);

await navigate('/en' + ROUTE);
await fill('155', '85');
await setInput('age', '52');
await setInput('smoker', 'yes');
await setInput('totalCholesterol', '260');
await setInput('hdl', '35');
await setInput('triglycerides', '210');
await waitFor("document.querySelector('[data-r6-ratio=tc_hdl]')?.textContent.includes('7.4')");
await shot('tool-075-en-lipids');
check('en-lipids', 'TC/HDL is 7.4', (await text('[data-r6-ratio=tc_hdl]')).includes('7.4'), await text('[data-r6-ratio=tc_hdl]'));
check('en-lipids', 'TG/HDL is 6', (await text('[data-r6-ratio=tg_hdl]')).includes('6'), await text('[data-r6-ratio=tg_hdl]'));
check('en-lipids', 'category is stage-2', await attr('[data-r6-category]', 'data-r6-category') === 'stage-2-hypertension', await attr('[data-r6-category]', 'data-r6-category'));
check('en-lipids', 'age and smoking are context only', (await text('[data-r6-context]')).includes('Age: 52') && (await text('[data-r6-context]')).includes('Current smoker'), await text('[data-r6-context]'));
check('en-lipids', 'score remains N/A with all inputs', await attr('[data-r6-na=arterial_risk_score]', 'data-r6-value') === 'NOT_AVAILABLE', await attr('[data-r6-na=arterial_risk_score]', 'data-r6-value'));

await navigate('/en' + ROUTE);
await fill('181', '121');
await shot('tool-075-en-severe');
check('en-severe', 'category is severe-range', await attr('[data-r6-category]', 'data-r6-category') === 'severe-range', await attr('[data-r6-category]', 'data-r6-category'));
const guidance = await text('[data-r6-guidance="severe-range"]');
check('en-severe', 'repeat after at least one minute', guidance.includes('Wait at least one minute and repeat'), guidance.slice(0, 120));
check('en-severe', 'symptom-dependent emergency advice', guidance.includes('call local emergency services now'), guidance.slice(-160));
check('en-severe', 'does not claim emergency', guidance.includes('does not assess symptoms or determine an emergency'), true);
check('en-severe', 'source link present', (await text('a[href*="heart.org"]')).includes('American Heart Association'), await text('a[href*="heart.org"]'));
check('en-severe', 'no false emergency finding heading', !(await body()).includes('Hypertensive emergency confirmed'), true);

check('en-genius', '12 boxes', await evaluate("document.querySelectorAll('[data-r6-box]').length") === 12, await evaluate("document.querySelectorAll('[data-r6-box]').length"));
check('en-genius', '5 core boxes', await evaluate("document.querySelectorAll('[data-core]').length") === 5, await evaluate("document.querySelectorAll('[data-core]').length"));
check('en-genius', 'box order 1..12', await evaluate("[...document.querySelectorAll('[data-r6-box]')].map(b=>b.getAttribute('data-r6-box')).join(',')") === '1,2,3,4,5,6,7,8,9,10,11,12', await evaluate("[...document.querySelectorAll('[data-r6-box]')].map(b=>b.getAttribute('data-r6-box')).join(',')"));
check('en-genius', 'CORE positions 2,3,7,9,12', await evaluate("[...document.querySelectorAll('[data-r6-box][data-core]')].map(b=>b.getAttribute('data-r6-box')).join(',')") === '2,3,7,9,12', await evaluate("[...document.querySelectorAll('[data-r6-box][data-core]')].map(b=>b.getAttribute('data-r6-box')).join(',')"));

const sensitivePattern = /systolic_mmhg|diastolic_mmhg|arterial-health-reading-v1|total_cholesterol|triglycerides/i;
const sensitiveRequests = requestLog.filter((request) => sensitivePattern.test(request.url + (request.postData ?? '')));
const healthRequests = requestLog.filter((request) => /supabase|openai|anthropic|groq|health-api/i.test(request.url + (request.postData ?? '')));
check('en-network', 'no reading payload to any API', sensitiveRequests.length === 0, JSON.stringify(sensitiveRequests));
check('en-network', 'no health/AI provider request', healthRequests.length === 0, JSON.stringify(healthRequests));
check('en-privacy', 'no history UI', await evaluate("document.querySelectorAll('[data-r6-history], a[href*=\"history\"]').length === 0"), true);
check('en-privacy', 'no AI explainer', await evaluate("document.querySelectorAll('[data-r6-ai], button[aria-label*=\"AI\"]').length === 0"), true);
check('en-privacy', 'no save/draft/dashboard controls', await evaluate("document.querySelectorAll('[data-r6-action=save],[data-r6-action=clear],[data-r6-action=draft]').length === 0"), true);

await setViewport(390, 844);
await navigate('/en' + ROUTE);
await fill('181', '121');
await shot('tool-075-en-mobile-severe');
check('en-mobile', 'no horizontal overflow at 390px', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), await evaluate('document.documentElement.scrollWidth + " / " + window.innerWidth'));
check('en-mobile', 'state is FULL', await state() === 'FULL', await state());

await setViewport(1440, 900);
await navigate('/ar' + ROUTE);
await shot('tool-075-ar-empty');
check('ar-empty', 'Arabic title rendered', (await text('h1')).includes('مدير صحة الشرايين'), await text('h1'));
check('ar-empty', 'tool dir is rtl', await attr('section[data-r6-tool]', 'dir') === 'rtl', await attr('section[data-r6-tool]', 'dir'));
check('ar-empty', 'state is EMPTY', await state() === 'EMPTY', await state());
check('ar-empty', 'Arabic source label present', (await body()).includes('جمعية القلب الأمريكية'), true);

await fill('١٢٠', '٨٠');
await shot('tool-075-ar-stage1');
check('ar-stage1', 'state is FULL', await state() === 'FULL', await state());
check('ar-stage1', 'Arabic stage-1 category', await attr('[data-r6-category]', 'data-r6-category') === 'stage-1-hypertension', await attr('[data-r6-category]', 'data-r6-category'));
check('ar-stage1', 'Arabic category text', (await body()).includes('نطاق المرحلة الأولى'), true);
check('ar-stage1', 'Arabic N/A text', (await body()).includes('غير متاح'), true);
check('ar-stage1', 'no horizontal overflow at 1440px', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), await evaluate('document.documentElement.scrollWidth + " / " + window.innerWidth'));

await setViewport(390, 844);
await navigate('/ar' + ROUTE);
await fill('١٨١', '١٢١');
await shot('tool-075-ar-mobile-severe');
check('ar-mobile', 'no horizontal overflow at 390px', await evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), await evaluate('document.documentElement.scrollWidth + " / " + window.innerWidth'));
check('ar-mobile', 'state is FULL', await state() === 'FULL', await state());
check('ar-mobile', 'Arabic severe category', await attr('[data-r6-category]', 'data-r6-category') === 'severe-range', await attr('[data-r6-category]', 'data-r6-category'));

const passed = results.filter((r) => r.pass).length;
const matrix = {
  toolId: 'mrx.tool.075-arterial-health-manager',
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
fs.writeFileSync(path.join(OUT, 'artifacts/tool-075-browser-matrix.json'), JSON.stringify(matrix, null, 2) + String.fromCharCode(10));
ws.close();
console.log(JSON.stringify({ scenarios: matrix.scenarioCount, checks: matrix.checks, passed, failed: matrix.failed, consoleErrors: consoleErrors.length, healthRequests: healthRequests.length, sensitiveRequests: sensitiveRequests.length }));
if (passed !== results.length) process.exit(1);
