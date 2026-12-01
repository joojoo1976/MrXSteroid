import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('../../../../', import.meta.url)));
const OUT = path.dirname(fileURLToPath(import.meta.url));
const BASE = 'http://127.0.0.1:3104';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const routes = [
  ['056', '/smarttools/cycle-management/tool-056-mini-pct-calculator', 'tool-056-mini-pct-calculator'],
  ['057', '/smarttools/hormonal-health/tool-057-free-testosterone-manager', 'tool-057-free-testosterone-manager'],
  ['058', '/smarttools/hormonal-health/tool-058-androgenic-balance-calculator', 'tool-058-androgenic-balance-calculator'],
  ['059', '/smarttools/hormonal-health/tool-059-androgen-receptor-optimizer', 'tool-059-androgen-receptor-optimizer'],
  ['060', '/smarttools/pharmacokinetics/tool-060-5-alpha-conversion-calculator', 'tool-060-5-alpha-conversion-calculator'],
  ['061', '/smarttools/medical-monitoring/tool-061-hair-loss-tracker', 'tool-061-hair-loss-tracker'],
  ['069', '/smarttools/medical-monitoring/tool-069-detoxification-optimizer', 'tool-069-detoxification-optimizer'],
];

const expected = new Map(routes.map(([n, , slug]) => {
  const i18n = JSON.parse(fs.readFileSync(path.join(ROOT, 'i18n', slug + '.json'), 'utf8'));
  return [n, { en: i18n.en.tool_name || i18n.en.title, ar: i18n.ar.tool_name || i18n.ar.title }];
}));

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

async function navigate(url, lang) {
  networkUrls = []; exceptions = []; consoleErrors = [];
  await send('Network.setCookie', { name: 'mrx_explicit_language', value: lang, url: BASE }, sid);
  await send('Page.navigate', { url }, sid);
  await waitFor("document.readyState === 'complete'");
  await waitFor("!!document.querySelector('[data-r6-state]')");
  await sleep(600);
}

const metricsExpr = `(() => {
  const attr = (selector, name) => { const el = document.querySelector(selector); return el ? el.getAttribute(name) : null; };
  return {
    state: attr('[data-r6-state]', 'data-r6-state'),
    dir: attr('main', 'dir') || document.documentElement.getAttribute('dir') || document.body.getAttribute('dir') || getComputedStyle(document.body).direction,
    title: document.querySelector('h1')?.textContent?.trim() || null,
    boxes: document.querySelectorAll('[data-r6-box]').length,
    coreBoxes: document.querySelectorAll('[data-core], [data-r6-core]').length,
    genius: attr('[data-r6-genius]', 'data-r6-genius'),
    aiExplainer: document.body.innerText.includes('AI explainer') || document.body.innerText.includes('شرح الذكاء الاصطناعي'),
    bodyTextLength: document.body.innerText.length
  };
})()`;

const results = [];
for (const [number, route, slug] of routes) {
  for (const lang of ['en', 'ar']) {
    const url = lang === 'ar' ? BASE + '/ar' + route : BASE + route;
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false }, sid);
    await navigate(url, lang);
    const metrics = await evaluate(metricsExpr);
    const apiUrls = [...new Set(networkUrls.filter((u) => /\/api\/|health-?data|tool[_-]?state/i.test(u)))];
    const healthApiUrls = apiUrls.filter((u) => /tool-0(5[6-9]|6[0-9])|health-?data|tool[_-]?state|dashboard/i.test(u));
    const relevantConsoleErrors = consoleErrors.filter((e) => /tool-0(5[6-9]|6[0-9])|TypeError|ReferenceError|hydration/i.test(e));
    const external = [...new Set(networkUrls.filter((u) => !u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('blob:')))];
    const fails = [];
    if (metrics.state !== 'EMPTY') fails.push('state=' + metrics.state);
    if (metrics.boxes !== 12) fails.push('boxes=' + metrics.boxes);
    if (metrics.dir !== (lang === 'ar' ? 'rtl' : 'ltr')) fails.push('dir=' + metrics.dir);
    const want = expected.get(number)[lang];
    if (metrics.title !== want) fails.push('title=' + metrics.title + ' expected=' + want);
    if (metrics.aiExplainer) fails.push('aiExplainer=visible');
    if (exceptions.length) fails.push('exceptions=' + exceptions.length);
    if (relevantConsoleErrors.length) fails.push('relevantConsoleErrors=' + relevantConsoleErrors.length);
    if (healthApiUrls.length) fails.push('healthApiUrls=' + healthApiUrls.length);
    results.push({ number, lang, url, slug, metrics, apiUrls, healthApiUrls, externalUrls: external, exceptions, consoleErrors, relevantConsoleErrors, failures: fails });
    console.log(number, lang, metrics.state, metrics.title, 'boxes=' + metrics.boxes, 'core=' + metrics.coreBoxes, 'fails=' + fails.length);
  }
}

// 069 FULL interaction: prove the merged page still computes and renders the 12 boxes.
const fullUrl = BASE + '/smarttools/medical-monitoring/tool-069-detoxification-optimizer';
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false }, sid);
await navigate(fullUrl, 'en');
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
await evaluate(fillAll);
await waitFor("document.querySelector('[data-r6-state]').getAttribute('data-r6-state') === 'FULL'");
await sleep(800);
const fullMetrics = await evaluate(metricsExpr);
const fullFails = [];
if (fullMetrics.state !== 'FULL') fullFails.push('state=' + fullMetrics.state);
if (fullMetrics.boxes !== 12) fullFails.push('boxes=' + fullMetrics.boxes);
if (fullMetrics.coreBoxes !== 5) fullFails.push('coreBoxes=' + fullMetrics.coreBoxes);
results.push({ number: '069', lang: 'en', url: fullUrl, slug: 'tool-069-detoxification-optimizer', scenario: 'full', metrics: fullMetrics, exceptions, consoleErrors, failures: fullFails });
console.log('069 full', fullMetrics.state, 'boxes=' + fullMetrics.boxes, 'core=' + fullMetrics.coreBoxes, 'fails=' + fullFails.length);

const failures = results.filter((r) => r.failures.length > 0);
const report = { capturedAt: new Date().toISOString(), base: BASE, browser: version.Browser, buildId: fs.readFileSync(path.join(ROOT, '.next', 'BUILD_ID'), 'utf8').trim(), scenarios: results, summary: { total: results.length, passed: results.length - failures.length, failed: failures.length } };
fs.writeFileSync(path.join(OUT, 'browser-matrix.json'), JSON.stringify(report, null, 2));
console.log('SCENARIOS=' + results.length + ' FAILURES=' + failures.length);
if (failures.length) console.log(JSON.stringify(failures, null, 2));
ws.close();
process.exit(failures.length ? 1 : 0);
