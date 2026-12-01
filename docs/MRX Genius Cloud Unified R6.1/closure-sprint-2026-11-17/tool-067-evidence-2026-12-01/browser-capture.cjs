const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const OUT = process.env.OUT_DIR;
if (!OUT) throw new Error('OUT_DIR is required');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:3103';
const DEBUG = 'http://127.0.0.1:9223';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function request(url, method) {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method: method || 'GET' }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body }));
    });
    req.on('error', reject);
    req.end();
  });
}

async function main() {
  const tabs = JSON.parse((await request(DEBUG + '/json')).body);
  const page = tabs.find((tab) => tab.type === 'page');
  if (!page) throw new Error('no page target');
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let nextId = 1;
  const pending = new Map();
  const consoleErrors = [];
  const pageExceptions = [];
  const networkLog = [];
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Network.requestWillBeSent') {
      const req = message.params.request;
      networkLog.push({ url: req.url, method: req.method, type: message.params.type, postData: req.postData || null });
    }
    if (message.method === 'Runtime.exceptionThrown') {
      const exceptionText = message.params.exceptionDetails?.text || 'exception';
      pageExceptions.push(exceptionText);
      consoleErrors.push(exceptionText);
    }
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      consoleErrors.push(message.params.args.map((arg) => arg.value || arg.description || '').join(' '));
    }
    if (!message.id) return;
    const waiter = pending.get(message.id);
    if (!waiter) return;
    pending.delete(message.id);
    if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
    else waiter.resolve(message.result);
  });
  const send = (method, params) => new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params: params || {} }));
  });
  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const waitFor = async (expression, label) => {
    for (let i = 0; i < 200; i += 1) {
      if (await evaluate(expression)) return;
      await sleep(100);
    }
    throw new Error('timeout waiting for ' + label);
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Runtime.discardConsoleEntries');
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Network.clearBrowserCache');

  const healthNetwork = () => networkLog.filter((entry) => {
    const text = (entry.url + ' ' + (entry.postData || '')).toLowerCase();
    if (entry.type === 'Document') return false;
    return text.includes('total_testosterone') || text.includes('estradiol_pg_ml') || text.includes('tool-067') || text.includes('/api/ai');
  });

  async function navigate(url, locale) {
    networkLog.length = 0;
    await send('Network.clearBrowserCookies');
    await send('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' });
    await send('Network.setCookie', { name: 'mrx_locale', value: locale, url: BASE, path: '/' });
    await send('Page.navigate', { url });
    await waitFor("document.readyState === 'complete'", 'document complete');
    await waitFor("!!document.querySelector('[data-r6-field=\"total_testosterone_ng_dl\"]')", '067 input');
    await sleep(500);
  }

  async function viewport(width, height, mobile) {
    await send('Emulation.setDeviceMetricsOverride', {
      width, height, deviceScaleFactor: mobile ? 2 : 1, mobile,
      screenWidth: width, screenHeight: height,
    });
  }

  async function screenshot(file, width) {
    const metrics = await send('Page.getLayoutMetrics');
    const height = Math.ceil(metrics.cssContentSize.height);
    const shot = await send('Page.captureScreenshot', {
      format: 'png', captureBeyondViewport: true,
      clip: { x: 0, y: 0, width, height, scale: 1 },
    });
    fs.writeFileSync(path.join(OUT, file), Buffer.from(shot.data, 'base64'));
    return { type: 'screenshot', phase: file.replace('.png', ''), file, width, height };
  }

  async function instrument() {
    await evaluate("(() => { window.__r6Net = []; const of = window.fetch; window.fetch = (...a) => { window.__r6Net.push('fetch:' + String(a[0])); return of(...a); }; const oo = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function(m,u){ window.__r6Net.push('xhr:' + String(u)); return oo.apply(this, arguments); }; return true; })()");
  }

  async function setField(name, value) {
    const expr = "(() => { const el = document.querySelector('[data-r6-field=" + JSON.stringify(name) + "]'); if (!el) throw new Error('missing field'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, " + JSON.stringify(value) + "); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true; })()";
    await evaluate(expr);
    await sleep(300);
  }

  async function setWhatIf(value) {
    const expr = "(() => { const el = document.querySelector('[data-r6-whatif]'); if (!el) throw new Error('missing what-if'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, " + JSON.stringify(value) + "); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true; })()";
    await evaluate(expr);
    await waitFor("!!document.querySelector('[data-r6-whatif-result=\"true\"]')", 'what-if result');
    await sleep(250);
  }

  async function snapshot() {
    return evaluate("(() => { const val = (s) => document.querySelector(s)?.textContent || ''; const at = (s,n) => document.querySelector(s)?.getAttribute(n) || ''; const f = (n) => document.querySelector('[data-r6-field=\"' + n + '\"]'); const boxes = [...document.querySelectorAll('[data-r6-box]')]; const text = document.body.innerText; const cross = [...document.querySelectorAll('[data-r6-box=\"8\"] a')].map((a) => a.getAttribute('href') || ''); const entries = [...Object.entries(localStorage), ...Object.entries(sessionStorage)]; return { url: location.href, lang: document.documentElement.lang, dir: document.querySelector('main')?.getAttribute('dir'), title: document.querySelector('h1')?.textContent, state: at('[data-r6-state]','data-r6-state'), stateText: document.querySelector('[data-r6-state]')?.innerText || '', t: f('total_testosterone_ng_dl')?.value, e2: f('estradiol_pg_ml')?.value, fields: document.querySelectorAll('[data-r6-field]').length, boxes: boxes.length, boxNumbers: boxes.map((el) => el.getAttribute('data-r6-box')), cores: [...document.querySelectorAll('[data-core]')].map((el) => el.getAttribute('data-core')), primary: at('[data-r6-primary]','data-r6-primary'), tAttr: at('[data-r6-t]','data-r6-t'), e2Attr: at('[data-r6-e2]','data-r6-e2'), tPg: at('[data-r6-t-pg]','data-r6-t-pg'), quotient: at('[data-r6-quotient]','data-r6-quotient'), quotientText: val('[data-r6-quotient]'), balance: at('[data-r6-balance]','data-r6-balance'), optimal: at('[data-r6-optimal]','data-r6-optimal'), estrogen: at('[data-r6-estrogen]','data-r6-estrogen'), androgen: at('[data-r6-androgen]','data-r6-androgen'), warnings: at('[data-r6-warnings]','data-r6-warnings'), clinical: at('[data-r6-clinical]','data-r6-clinical'), reference: at('[data-r6-reference]','data-r6-reference'), confidence: at('[data-r6-confidence]','data-r6-confidence'), errorText: document.querySelector('[role=\"alert\"]')?.textContent || '', e2Invalid: f('estradiol_pg_ml')?.getAttribute('aria-invalid'), crossHrefs: cross, crossHrefsOk: cross.length === 2 && cross.includes('/smarttools/hormonal-health/tool-066-estrogen-sensitivity-manager') && cross.includes('/smarttools/medical-monitoring/tool-068-gynecomastia-tracker'), exportDisabled: document.querySelector('[data-r6-action=\"export\"]')?.disabled, whatIf: document.querySelector('[data-r6-whatif-result=\"true\"]')?.innerText || '', local: localStorage.length, session: sessionStorage.length, localKeys: Object.keys(localStorage), sessionKeys: Object.keys(sessionStorage), healthStorageLeak: entries.some(([k,v]) => /total_testosterone|estradiol|tool-067/i.test(k + ' ' + v)), aiPanel: /AI results explainer|مساعد تفسير النتائج/.test(text), undefinedText: text.includes('undefined'), noForbiddenClaims: !/Estrogen Dominance|Androgen Excess|Crushed E2|Clinical Warning|Treatment Recommendation/.test(text), overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth, width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth, text: text }; })()");
  }

  const results = [];
  const failures = [];
  const locales = [
    { id: 'en', base: BASE + '/smarttools/hormonal-health/tool-067-estrogen-balance-calculator', title: 'Estrogen Balance Calculator', t: '600', e2: '30', invalid: '-1', whatIf: '500', error: 'Enter a number using digits only' },
    { id: 'ar', base: BASE + '/ar/smarttools/hormonal-health/tool-067-estrogen-balance-calculator', title: 'حاسبة التوازن الإستروجيني', t: '٦٠٠', e2: '٣٠', invalid: '-١', whatIf: '٥٠٠', error: 'أدخل رقماً' },
  ];

  for (const locale of locales) {
    for (const device of [{ id: '1440', width: 1440, height: 900, mobile: false }, { id: '390', width: 390, height: 900, mobile: true }]) {
      await viewport(device.width, device.height, device.mobile);
      await navigate(locale.base, locale.id);
      await instrument();
      const prefix = 'tool-067-' + locale.id + '-' + device.id + '-';

      const empty = await snapshot();
      results.push({ locale: locale.id, device: device.id, phase: 'empty', ...empty });
      results.push(await screenshot(prefix + 'empty.png', device.width));
      if (empty.state !== 'EMPTY') failures.push(locale.id + '/' + device.id + ': empty state ' + empty.state);
      if (empty.title !== locale.title) failures.push(locale.id + '/' + device.id + ': title');
      if (empty.t !== '' || empty.e2 !== '') failures.push(locale.id + '/' + device.id + ': default values');
      if (empty.fields !== 2 || empty.boxes !== 12) failures.push(locale.id + '/' + device.id + ': fields/boxes');
      if (JSON.stringify(empty.cores) !== JSON.stringify(['c1','c2','c3','c4','c5'])) failures.push(locale.id + '/' + device.id + ': core order');
      if (empty.exportDisabled !== true) failures.push(locale.id + '/' + device.id + ': export enabled empty');
      if (empty.crossHrefsOk !== true) failures.push(locale.id + '/' + device.id + ': cross hrefs');
      if (empty.overflow !== false) failures.push(locale.id + '/' + device.id + ': empty overflow');
      if (empty.aiPanel !== false) failures.push(locale.id + '/' + device.id + ': AI panel');

      await setField('total_testosterone_ng_dl', locale.t);
      await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'PARTIAL'", 'PARTIAL');
      const partial = await snapshot();
      results.push({ locale: locale.id, device: device.id, phase: 'partial', ...partial });
      results.push(await screenshot(prefix + 'partial.png', device.width));
      if (partial.state !== 'PARTIAL' || partial.primary !== '') failures.push(locale.id + '/' + device.id + ': partial');

      await setField('estradiol_pg_ml', locale.invalid);
      await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'INVALID'", 'INVALID');
      const invalid = await snapshot();
      results.push({ locale: locale.id, device: device.id, phase: 'invalid', ...invalid });
      results.push(await screenshot(prefix + 'invalid.png', device.width));
      if (invalid.state !== 'INVALID' || invalid.primary !== '') failures.push(locale.id + '/' + device.id + ': invalid');
      if (!invalid.errorText.includes(locale.error)) failures.push(locale.id + '/' + device.id + ': localized error');
      if (invalid.e2Invalid !== 'true') failures.push(locale.id + '/' + device.id + ': aria-invalid');
      if (invalid.overflow !== false) failures.push(locale.id + '/' + device.id + ': invalid overflow');

      await setField('estradiol_pg_ml', locale.e2);
      await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'FULL'", 'FULL');
      const full = await snapshot();
      results.push({ locale: locale.id, device: device.id, phase: 'full', ...full });
      results.push(await screenshot(prefix + 'full.png', device.width));
      if (full.state !== 'FULL' || full.primary !== 'quotient') failures.push(locale.id + '/' + device.id + ': full state');
      if (full.quotient !== '200' || full.quotientText !== '200.00') failures.push(locale.id + '/' + device.id + ': quotient');
      if (full.tPg !== '6000') failures.push(locale.id + '/' + device.id + ': T pg/mL');
      for (const key of ['balance','optimal','estrogen','androgen','warnings','clinical','reference']) {
        if (full[key] !== 'NOT_AVAILABLE') failures.push(locale.id + '/' + device.id + ': ' + key + '=' + full[key]);
      }
      if (full.confidence !== 'NOT_ASSESSED') failures.push(locale.id + '/' + device.id + ': confidence');
      if (full.exportDisabled !== false) failures.push(locale.id + '/' + device.id + ': export disabled full');
      if (full.overflow !== false) failures.push(locale.id + '/' + device.id + ': full overflow');
      if (full.undefinedText !== false) failures.push(locale.id + '/' + device.id + ': undefined text');
      if (full.noForbiddenClaims !== true) failures.push(locale.id + '/' + device.id + ': forbidden claim text');
      if (full.healthStorageLeak !== false) failures.push(locale.id + '/' + device.id + ': health storage');
      if (full.aiPanel !== false) failures.push(locale.id + '/' + device.id + ': AI panel full');

      await setWhatIf(locale.whatIf);
      const whatIf = await snapshot();
      results.push({ locale: locale.id, device: device.id, phase: 'whatif', ...whatIf });
      results.push(await screenshot(prefix + 'whatif.png', device.width));
      if (!whatIf.whatIf.includes('166.67')) failures.push(locale.id + '/' + device.id + ': what-if value');
      if (whatIf.overflow !== false) failures.push(locale.id + '/' + device.id + ': whatif overflow');

      if (healthNetwork().length !== 0) failures.push(locale.id + '/' + device.id + ': health network ' + JSON.stringify(healthNetwork()));
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl: BASE,
    commit: process.env.COMMIT || '622f3375259890fc6b0fa49c9ad8fb9ed41ff09d',
    buildId: process.env.BUILD_ID || null,
    failures,
    consoleErrors,
    pageExceptions,
    healthNetwork: healthNetwork(),
    results,
  };
  fs.writeFileSync(path.join(OUT, 'browser-evidence.json'), JSON.stringify(report, null, 2));
  socket.close();
  if (failures.length) {
    console.error(JSON.stringify({ failures, consoleErrors, pageExceptions }, null, 2));
    process.exitCode = 1;
  } else {
    console.log(JSON.stringify({ ok: true, phases: results.filter((r) => r.state).length, failures: 0, consoleErrors, pageExceptions }, null, 2));
  }
}

main().catch((error) => { console.error(error); process.exit(1); });
