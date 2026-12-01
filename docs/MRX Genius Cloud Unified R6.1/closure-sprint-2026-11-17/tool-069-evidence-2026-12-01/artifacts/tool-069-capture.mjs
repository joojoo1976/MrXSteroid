import fs from 'node:fs';
import path from 'node:path';

const BASE = 'http://127.0.0.1:3104';
const OUT = 'E:/MrXSteroid-worktrees/tool069-artifacts';
const PNG = path.join(OUT, 'png');
fs.mkdirSync(PNG, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const version = await (await fetch('http://127.0.0.1:9223/json/version')).json();
const ws = new WebSocket(version.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

let nextId = 0;
const pending = new Map();
let networkUrls = [];
let exceptions = [];
let consoleErrors = [];
ws.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message)); else resolve(message.result);
    return;
  }
  if (message.method === 'Network.requestWillBeSent') networkUrls.push(message.params.request.url);
  if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails.text || 'exception');
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') consoleErrors.push((message.params.args || []).map((arg) => arg.value || arg.description || 'console.error').join(' '));
  if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') consoleErrors.push(message.params.entry.text || 'log.error');
});

function send(method, params = {}, sessionId) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error('CDP timeout: ' + method)); } }, 30000);
  });
}

const target = await send('Target.createTarget', { url: 'about:blank' });
const attached = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
const sid = attached.sessionId;
for (const domain of ['Page', 'Runtime', 'Network', 'Log']) await send(domain + '.enable', {}, sid);

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sid);
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || 'evaluation failed');
  return result.result.value;
}

async function waitFor(expression, timeoutMs = 20000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await evaluate(expression)) return true;
    await sleep(250);
  }
  throw new Error('waitFor timeout: ' + expression);
}

async function size(width, height, mobile) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile }, sid);
}

async function navigate(url) {
  networkUrls = []; exceptions = []; consoleErrors = [];
  const lang = url.includes('/ar/') ? 'ar' : 'en';
  await send('Network.setCookie', { name: 'mrx_explicit_language', value: lang, url: BASE }, sid);
  await send('Page.navigate', { url }, sid);
  await waitFor("document.readyState === 'complete'");
  await waitFor("!!document.querySelector('[data-r6-state]')");
  await sleep(700);
}

const fillAll = `(() => {
  const set = (id, value) => {
    const el = document.querySelector('[data-r6-input="' + id + '"]');
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  };
  set('waterLiters', '3.5');
  set('fiberGrams', '35');
  set('cruciferousServings', '6');
  set('alcoholDrinks', '0');
  document.querySelector('[data-r6-field="nacSupport"] [data-r6-value="yes"]').click();
  document.querySelector('[data-r6-field="oralCompounds"] [data-r6-value="no"]').click();
  return true;
})()`;

const metricsExpr = `(() => {
  const attr = (selector, name) => { const el = document.querySelector(selector); return el ? el.getAttribute(name) : null; };
  const text = document.body.innerText;
  const count = text.match(new RegExp('([0-9]+)/6'));
  return {
    state: attr('[data-r6-state]', 'data-r6-state'),
    completeCount: count ? Number(count[1]) : null,
    dir: attr('main', 'dir'),
    water: attr('[data-r6-water]', 'data-r6-water'),
    fiber: attr('[data-r6-fiber]', 'data-r6-fiber'),
    cruciferous: attr('[data-r6-cruciferous]', 'data-r6-cruciferous'),
    alcohol: attr('[data-r6-alcohol]', 'data-r6-alcohol'),
    nac: attr('[data-r6-nac]', 'data-r6-nac'),
    oral: attr('[data-r6-oral]', 'data-r6-oral'),
    score: attr('[data-r6-score]', 'data-r6-score'),
    tier: attr('[data-r6-tier]', 'data-r6-tier'),
    burden: attr('[data-r6-burden]', 'data-r6-burden'),
    clinical: attr('[data-r6-clinical]', 'data-r6-clinical'),
    recommendations: attr('[data-r6-recommendations]', 'data-r6-recommendations'),
    warnings: attr('[data-r6-warnings]', 'data-r6-warnings'),
    reference: attr('[data-r6-reference]', 'data-r6-reference'),
    confidence: attr('[data-r6-confidence]', 'data-r6-confidence'),
    boxes: document.querySelectorAll('[data-r6-box]').length,
    coreBoxes: document.querySelectorAll('[data-core]').length,
    genius: attr('[data-r6-genius]', 'data-r6-genius'),
    title: document.querySelector('h1')?.textContent || null,
    hasTitle: text.includes('Detoxification Optimizer') || text.includes('محسّن إزالة السموم'),
    hasSafety: text.includes('Safety boundaries') || text.includes('حدود السلامة'),
    hasNoScoreText: text.includes('No approved hepatic support model') || text.includes('لا يوجد نموذج معتمد للدعم الكبدي'),
    bodyTextLength: text.length
  };
})()`;

const results = [];

async function scenario(name, url, width, height, mobile, action) {
  await size(width, height, mobile);
  await navigate(url);
  if (action) { await action(); await sleep(900); }
  const metrics = await evaluate(metricsExpr);
  const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: true }, sid);
  const file = path.join(PNG, name + '.png');
  fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
  const apiRequests = networkUrls.filter((u) => /\/api\/|tool-?069.*(supabase|health)|health-?data/i.test(u));
  const healthApi = apiRequests.filter((u) => /tool-?069|tool[_-]?state|dashboard|health-?data/i.test(u));
  const external = [...new Set(networkUrls.filter((u) => !u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')))];
  results.push({ name, url, width, height, mobile, finalUrl: await evaluate('location.href'), metrics, apiRequests: apiRequests.length, apiUrls: [...new Set(apiRequests)], healthApiRequests: healthApi.length, externalUrls: external, exceptions: exceptions.length, consoleErrors: consoleErrors.length, consoleErrorTexts: [...new Set(consoleErrors)], file: 'png/' + name + '.png' });
  console.log(name, metrics.state, metrics.title, 'boxes=' + metrics.boxes, 'api=' + apiRequests.length, 'healthApi=' + healthApi.length, 'external=' + external.length, 'exceptions=' + exceptions.length, 'console=' + consoleErrors.length);
}

const EN = BASE + '/smarttools/medical-monitoring/tool-069-detoxification-optimizer';
const AR = BASE + '/ar/smarttools/medical-monitoring/tool-069-detoxification-optimizer';

for (const [prefix, url, w, h, mobile] of [['en-desktop', EN, 1440, 1000, false], ['ar-desktop', AR, 1440, 1000, false], ['en-mobile', EN, 390, 844, true], ['ar-mobile', AR, 390, 844, true]]) {
  await scenario(prefix + '-empty', url, w, h, mobile, null);
  await scenario(prefix + '-partial', url, w, h, mobile, async () => {
    await evaluate("document.querySelector('[data-r6-field=\"nacSupport\"] [data-r6-value=\"yes\"]').click()");
    await waitFor("document.querySelector('[data-r6-state]').getAttribute('data-r6-state') === 'PARTIAL'");
  });
  await scenario(prefix + '-invalid', url, w, h, mobile, async () => {
    await evaluate(`(() => { const el = document.querySelector('[data-r6-input="waterLiters"]'); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(el, 'abc'); el.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
    await waitFor("document.querySelector('[data-r6-state]').getAttribute('data-r6-state') === 'INVALID'");
  });
  await scenario(prefix + '-full', url, w, h, mobile, async () => {
    await evaluate(fillAll);
    await waitFor("document.querySelector('[data-r6-state]').getAttribute('data-r6-state') === 'FULL'");
  });
}

await scenario('en-full-wide', EN, 1920, 1200, false, async () => { await evaluate(fillAll); await waitFor("document.querySelector('[data-r6-state]').getAttribute('data-r6-state') === 'FULL'"); });
await scenario('ar-full-wide', AR, 1920, 1200, false, async () => { await evaluate(fillAll); await waitFor("document.querySelector('[data-r6-state]').getAttribute('data-r6-state') === 'FULL'"); });
await scenario('en-flat-route', BASE + '/smarttools/tool-069-detoxification-optimizer', 1440, 1000, false, null);
await scenario('ar-flat-route', BASE + '/ar/smarttools/tool-069-detoxification-optimizer', 1440, 1000, false, null);

fs.writeFileSync(path.join(OUT, 'tool-069-browser-matrix.json'), JSON.stringify({ capturedAt: new Date().toISOString(), base: BASE, scenarios: results }, null, 2));
const failures = results.filter((r) => r.exceptions > 0 || r.healthApiRequests > 0 || r.metrics.boxes !== 12 || r.metrics.coreBoxes !== 5 || (r.name.startsWith('en-') && (r.metrics.title !== 'Detoxification Optimizer' || r.metrics.dir !== 'ltr')) || (r.name.startsWith('ar-') && (r.metrics.title !== 'محسّن إزالة السموم' || r.metrics.dir !== 'rtl')));
console.log('SCENARIOS=' + results.length + ' FAILURES=' + failures.length);
if (failures.length) console.log(JSON.stringify(failures, null, 2));
ws.close();
process.exit(failures.length ? 1 : 0);
