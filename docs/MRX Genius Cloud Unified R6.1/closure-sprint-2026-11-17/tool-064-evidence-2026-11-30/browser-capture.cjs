const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const OUT = process.env.OUT_DIR;
if (!OUT) throw new Error('OUT_DIR is required');
const BASE = 'http://localhost:3102';
const DEBUG = 'http://127.0.0.1:9223';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function request(url, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method }, (res) => {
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
  const networkLog = [];
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Network.requestWillBeSent') {
      const req = message.params.request;
      networkLog.push({ url: req.url, method: req.method, type: message.params.type, postData: req.postData || null });
    }
    if (message.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(message.params.exceptionDetails?.text || 'exception');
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
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const waitFor = async (expression, label) => {
    for (let i = 0; i < 150; i += 1) {
      if (await evaluate(expression)) return;
      await sleep(100);
    }
    throw new Error('timeout waiting for ' + label);
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Network.clearBrowserCache');

  const apiRequests = () => networkLog.filter((entry) => entry.url.includes('/api/')).map((entry) => ({ url: entry.url, method: entry.method, postData: entry.postData }));
  const externalRequests = () => networkLog.filter((entry) => !entry.url.startsWith(BASE) && !entry.url.startsWith('data:') && !entry.url.startsWith('blob:')).map((entry) => entry.url);
  const healthTokens = ['sperm', 'recovery', 'months_since_last_cycle', 'tool-064'];
  const healthApiRequests = () => apiRequests().filter((entry) => healthTokens.some((token) => (entry.url + ' ' + (entry.postData || '')).toLowerCase().includes(token)));
  const healthExternalRequests = () => externalRequests().filter((url) => healthTokens.some((token) => url.toLowerCase().includes(token)));

  async function navigate(url, locale) {
    networkLog.length = 0;
    await send('Network.clearBrowserCookies');
    await send('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' });
    await send('Network.setCookie', { name: 'mrx_locale', value: locale, url: BASE, path: '/' });
    await send('Page.navigate', { url });
    await waitFor("document.readyState === 'complete'", 'document complete');
    await waitFor("!!document.querySelector('[data-r6-field=\"months_since_last_cycle\"]')", 'tool input');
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

  async function instrumentNetwork() {
    await evaluate(`(() => {
      window.__r6Net = [];
      window.__r6Storage = { local: localStorage.length, session: sessionStorage.length, cookie: document.cookie };
      const originalFetch = window.fetch;
      window.fetch = (...args) => { window.__r6Net.push('fetch:' + String(args[0])); return originalFetch(...args); };
      const originalOpen = XMLHttpRequest.prototype.open;
      XMLHttpRequest.prototype.open = function (method, url) { window.__r6Net.push('xhr:' + String(url)); return originalOpen.apply(this, arguments); };
      const originalBeacon = navigator.sendBeacon;
      navigator.sendBeacon = (...args) => { window.__r6Net.push('beacon:' + String(args[0])); return originalBeacon.apply(navigator, args); };
      return true;
    })()`);
  }

  async function setField(name, value) {
    await evaluate(`(() => {
      const el = document.querySelector('[data-r6-field="' + ${JSON.stringify(name)} + '"]');
      if (!el) throw new Error('missing ' + ${JSON.stringify(name)});
      const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, ${JSON.stringify(value)});
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    })()`);
    await sleep(250);
  }

  async function setWhatIf(value) {
    await evaluate(`(() => {
      const el = document.querySelector('[data-r6-whatif]');
      if (!el) throw new Error('missing what-if');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, ${JSON.stringify(value)});
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    })()`);
    await waitFor("!!document.querySelector('[data-r6-whatif-result=\"true\"]')", 'what-if result');
    await sleep(250);
  }

  async function snapshot() {
    return evaluate(`(() => {
      const main = document.querySelector('main');
      const fields = [...document.querySelectorAll('[data-r6-field]')];
      const boxes = [...document.querySelectorAll('[data-r6-box]')];
      const cores = [...document.querySelectorAll('[data-core]')].map((el) => el.getAttribute('data-core'));
      const val = (selector) => document.querySelector(selector)?.textContent || '';
      const field = (name) => document.querySelector('[data-r6-field="' + name + '"]');
      const net = window.__r6Net || [];
      const storage = window.__r6Storage || {};
      const text = document.body.innerText;
      const cross = [...document.querySelectorAll('[data-r6-box="8"] a')].map((a) => a.getAttribute('href') || '');
      const expected = [
        '/smarttools/hormonal-health/tool-063-testicular-suppression-calculator',
        '/smarttools/pharmacokinetics/tool-065-aromatase-conversion-calculator',
      ];
      const storageEntries = [...Object.entries(localStorage), ...Object.entries(sessionStorage)];
      const tokens = ['sperm', 'recovery', 'months_since_last_cycle', 'tool-064'];
      return {
        url: location.href,
        lang: document.documentElement.lang,
        dir: main?.getAttribute('dir'),
        title: document.querySelector('h1')?.textContent,
        state: document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state'),
        stateTitle: document.querySelector('[data-r6-state] p')?.textContent || '',
        stateText: document.querySelector('[data-r6-state]')?.innerText || '',
        monthsValue: field('months_since_last_cycle')?.value,
        sleepValue: field('reported_sleep_hours')?.value,
        fields: fields.length,
        boxes: boxes.length,
        boxNumbers: boxes.map((el) => el.getAttribute('data-r6-box')),
        cores,
        primary: val('[data-r6-primary="timeline"]'),
        weeks: val('[data-r6-weeks]'),
        months: val('[data-r6-months]'),
        blocks: val('[data-r6-blocks]'),
        clinical: document.querySelector('[data-r6-clinical]')?.getAttribute('data-r6-clinical'),
        reference: document.querySelectorAll('[data-r6-clinical] dd')[8]?.textContent || '',
        confidence: document.querySelectorAll('[data-r6-clinical] dd')[9]?.textContent || '',
        errorText: document.querySelector('[role="alert"]')?.textContent || '',
        weeksAriaInvalid: field('months_since_last_cycle')?.getAttribute('aria-invalid'),
        crossHrefs: cross,
        crossHrefsOk: cross.length === 2 && expected.every((href) => cross.includes(href)),
        noUndefinedText: !text.includes('undefined'),
        noLegacyPercent: !/(?:^|[^0-9])(?:40|70|90|95)\\s*%/.test(text),
        noLegacyRecovery: !/(?:recovery|التعافي)[^\\n]{0,40}\\b(?:[1-9]|1[0-9])\\s*(?:months?|أشهر|شهر)/i.test(text),
        whatIf: document.querySelector('[data-r6-whatif-result="true"]')?.innerText || '',
        healthStorageLeak: storageEntries.some(([key, value]) => tokens.some((token) => (key + ' ' + value).toLowerCase().includes(token))),
        aiPanelPresent: /AI results explainer|مساعد تفسير النتائج/.test(text),
        local: localStorage.length,
        session: sessionStorage.length,
        cookie: document.cookie,
        net,
        storage,
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        width: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        exportDisabled: document.querySelector('[data-r6-action="export"]')?.disabled,
        text,
      };
    })()`);
  }

  const results = [];
  const failures = [];
  const localeRoutes = [
    {
      id: 'en',
      url: BASE + '/smarttools/reproductive-wellbeing/tool-064-sperm-production-optimizer',
      title: 'Sperm Production Optimizer',
      error: 'Enter a number using digits only',
      fullMonths: '6',
      invalidMonths: '-1',
    },
    {
      id: 'ar',
      url: BASE + '/ar/smarttools/reproductive-wellbeing/tool-064-sperm-production-optimizer',
      title: 'محسّن إنتاج الحيوانات المنوية',
      error: 'أدخل رقماً',
      fullMonths: '٦',
      invalidMonths: '-١',
    },
  ];

  for (const route of localeRoutes) {
    await viewport(1440, 900, false);
    await navigate(route.url, route.id);
    await instrumentNetwork();

    const empty = await snapshot();
    results.push({ locale: route.id, phase: 'empty-1440', ...empty });
    results.push(await screenshot('tool-064-' + route.id + '-1440-empty.png', 1440));
    if (empty.state !== 'EMPTY') failures.push(route.id + ': empty state ' + empty.state);
    if (empty.title !== route.title) failures.push(route.id + ': title mismatch');
    if (empty.monthsValue !== '' || empty.sleepValue !== '') failures.push(route.id + ': default values present');
    if (empty.fields !== 2 || empty.boxes !== 12) failures.push(route.id + ': field/box count');
    if (JSON.stringify(empty.cores) !== JSON.stringify(['c1', 'c2', 'c3', 'c4', 'c5'])) failures.push(route.id + ': core order');
    if (empty.primary !== '') failures.push(route.id + ': primary shown while empty');
    if (empty.exportDisabled !== true) failures.push(route.id + ': export enabled while empty');
    if (empty.crossHrefsOk !== true) failures.push(route.id + ': cross hrefs');
    if (empty.noUndefinedText !== true) failures.push(route.id + ': undefined text');
    if (empty.noLegacyPercent !== true) failures.push(route.id + ': legacy percent text');
    if (empty.overflow !== false) failures.push(route.id + ': overflow');
    if (empty.aiPanelPresent !== false) failures.push(route.id + ': AI panel');
    if (healthApiRequests().length !== 0) failures.push(route.id + ': health API on load');

    await setField('reported_sleep_hours', '7');
    await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'PARTIAL'", 'PARTIAL');
    const partial = await snapshot();
    results.push({ locale: route.id, phase: 'partial-1440', ...partial });
    results.push(await screenshot('tool-064-' + route.id + '-1440-partial.png', 1440));
    if (partial.state !== 'PARTIAL' || partial.primary !== '') failures.push(route.id + ': partial');

    await setField('months_since_last_cycle', route.invalidMonths);
    await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'INVALID'", 'INVALID');
    const invalid = await snapshot();
    results.push({ locale: route.id, phase: 'invalid-1440', ...invalid });
    results.push(await screenshot('tool-064-' + route.id + '-1440-invalid.png', 1440));
    if (invalid.state !== 'INVALID' || invalid.weeksAriaInvalid !== 'true') failures.push(route.id + ': invalid');
    if (!invalid.errorText.includes(route.error)) failures.push(route.id + ': localized error');
    if (invalid.primary !== '') failures.push(route.id + ': primary on invalid');

    await setField('months_since_last_cycle', route.fullMonths);
    await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'FULL'", 'FULL');
    const full = await snapshot();
    results.push({ locale: route.id, phase: 'full-1440', ...full });
    results.push(await screenshot('tool-064-' + route.id + '-1440-full.png', 1440));
    if (full.state !== 'FULL') failures.push(route.id + ': full state');
    if (full.months !== '6' || full.weeks !== '26.1' || full.blocks !== '2') failures.push(route.id + ': descriptive values');
    if (full.clinical !== 'NOT_AVAILABLE') failures.push(route.id + ': clinical N/A');
    if (full.reference !== 'NOT AVAILABLE' && full.reference !== 'غير متاح') failures.push(route.id + ': reference N/A');
    if (full.confidence !== 'NOT ASSESSED' && full.confidence !== 'غير مُقيَّم') failures.push(route.id + ': confidence');
    if (full.exportDisabled !== false) failures.push(route.id + ': export still disabled');
    if (full.noLegacyPercent !== true) failures.push(route.id + ': full legacy percent');
    if (full.crossHrefsOk !== true) failures.push(route.id + ': full cross refs');
    if (healthApiRequests().length !== 0) failures.push(route.id + ': health API on full');
    if (healthExternalRequests().length !== 0) failures.push(route.id + ': health external on full');

    await setWhatIf('12');
    const whatIf = await snapshot();
    results.push({ locale: route.id, phase: 'whatif-1440', ...whatIf });
    results.push(await screenshot('tool-064-' + route.id + '-1440-whatif.png', 1440));
    if (!whatIf.whatIf.includes('52.1') || !whatIf.whatIf.includes('4')) failures.push(route.id + ': what-if values');

    await viewport(390, 844, true);
    const mobileFull = await snapshot();
    results.push({ locale: route.id, phase: 'full-390', ...mobileFull });
    results.push(await screenshot('tool-064-' + route.id + '-390-full.png', 390));
    if (mobileFull.overflow !== false) failures.push(route.id + ': mobile full overflow');

    await navigate(route.url, route.id);
    const mobileEmpty = await snapshot();
    results.push({ locale: route.id, phase: 'empty-390', ...mobileEmpty });
    results.push(await screenshot('tool-064-' + route.id + '-390-empty.png', 390));
    if (mobileEmpty.state !== 'EMPTY' || mobileEmpty.overflow !== false) failures.push(route.id + ': mobile empty');
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    base: BASE,
    consoleErrors,
    networkRequests: networkLog.length,
    healthApiRequests: healthApiRequests().length,
    healthExternalRequests: healthExternalRequests().length,
    snapshots: results.filter((entry) => entry.type !== 'screenshot').length,
    screenshots: results.filter((entry) => entry.type === 'screenshot').length,
    failures,
    ok: failures.length === 0,
  };
  fs.writeFileSync(path.join(OUT, 'browser-evidence.json'), JSON.stringify({ summary, results }, null, 2));
  console.log(JSON.stringify(summary, null, 2));
  process.exit(failures.length > 0 ? 1 : 0);
}

main().catch((error) => { console.error(error); process.exit(1); });
