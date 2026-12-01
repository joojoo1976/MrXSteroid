const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const OUT = process.env.OUT_DIR;
if (!OUT) throw new Error('OUT_DIR is required');
const BASE = process.env.BASE_URL || 'http://localhost:3102';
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
  await send('Runtime.discardConsoleEntries');
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Network.clearBrowserCache');

  const apiRequests = () => networkLog.filter((entry) => entry.url.includes('/api/')).map((entry) => ({ url: entry.url, method: entry.method, postData: entry.postData }));
  const externalRequests = () => networkLog.filter((entry) => !entry.url.startsWith(BASE) && !entry.url.startsWith('data:') && !entry.url.startsWith('blob:')).map((entry) => entry.url);
  const tokens = ['estrogen', 'sensitivity', 'water_retention', 'nipple_sensitivity', 'mood_lability', 'libido_impact', 'tool-066', 'e2_level_pg_ml'];
  const healthApiRequests = () => apiRequests().filter((entry) => tokens.some((token) => (entry.url + ' ' + (entry.postData || '')).toLowerCase().includes(token)));
  const healthExternalRequests = () => externalRequests().filter((url) => tokens.some((token) => url.toLowerCase().includes(token)));

  async function navigate(url, locale) {
    networkLog.length = 0;
    await send('Network.clearBrowserCookies');
    await send('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' });
    await send('Network.setCookie', { name: 'mrx_locale', value: locale, url: BASE, path: '/' });
    await send('Page.navigate', { url });
    await waitFor("document.readyState === 'complete'", 'document complete');
    await waitFor("!!document.querySelector('[data-r6-field=\"water_retention_score\"]')", 'tool input');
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
      const attr = (selector, name) => document.querySelector(selector)?.getAttribute(name) || '';
      const field = (name) => document.querySelector('[data-r6-field="' + name + '"]');
      const net = window.__r6Net || [];
      const storage = window.__r6Storage || {};
      const text = document.body.innerText;
      const cross = [...document.querySelectorAll('[data-r6-box="8"] a')].map((a) => a.getAttribute('href') || '');
      const expected = [
        '/smarttools/pharmacokinetics/tool-065-aromatase-conversion-calculator',
        '/smarttools/hormonal-health/tool-067-estrogen-balance-calculator',
      ];
      const storageEntries = [...Object.entries(localStorage), ...Object.entries(sessionStorage)];
      const tokens = ['estrogen', 'sensitivity', 'water_retention', 'nipple_sensitivity', 'mood_lability', 'libido_impact', 'tool-066', 'e2_level_pg_ml'];
      return {
        url: location.href,
        lang: document.documentElement.lang,
        dir: main?.getAttribute('dir'),
        title: document.querySelector('h1')?.textContent,
        state: document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state'),
        stateTitle: document.querySelector('[data-r6-state] p')?.textContent || '',
        stateText: document.querySelector('[data-r6-state]')?.innerText || '',
        e2Value: field('e2_level_pg_ml')?.value,
        waterValue: field('water_retention_score')?.value,
        nippleValue: field('nipple_sensitivity')?.value,
        moodValue: field('mood_lability_score')?.value,
        libidoValue: field('libido_impact')?.value,
        fields: fields.length,
        boxes: boxes.length,
        boxNumbers: boxes.map((el) => el.getAttribute('data-r6-box')),
        cores,
        primary: val('[data-r6-primary="symptoms"]'),
        domains: attr('[data-r6-domains]', 'data-r6-domains'),
        e2: attr('[data-r6-e2-context]', 'data-r6-e2-context'),
        pattern: attr('[data-r6-pattern]', 'data-r6-pattern'),
        score: attr('[data-r6-score]', 'data-r6-score'),
        band: attr('[data-r6-band]', 'data-r6-band'),
        clinical: attr('[data-r6-clinical]', 'data-r6-clinical'),
        reference: attr('[data-r6-reference]', 'data-r6-reference'),
        confidence: attr('[data-r6-confidence]', 'data-r6-confidence'),
        errorText: document.querySelector('[role="alert"]')?.textContent || '',
        e2AriaInvalid: field('e2_level_pg_ml')?.getAttribute('aria-invalid'),
        crossHrefs: cross,
        crossHrefsOk: cross.length === 2 && expected.every((href) => cross.includes(href)),
        noUndefinedText: !text.includes('undefined'),
        noLegacyText: !/(?:total_symptom_score|high-sensitivity|low-sensitivity|normal-sensitivity|estrogenic burden|asymptomatic)/i.test(text),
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
      url: BASE + '/smarttools/hormonal-health/tool-066-estrogen-sensitivity-manager',
      title: 'Estrogen Sensitivity Manager',
      error: 'Enter a number using digits only',
      fullE2: '30',
      invalidE2: '-1',
      fullDomains: '3',
    },
    {
      id: 'ar',
      url: BASE + '/ar/smarttools/hormonal-health/tool-066-estrogen-sensitivity-manager',
      title: 'مدير حساسية الإستروجين',
      error: 'أدخل رقماً',
      fullE2: '٣٠',
      invalidE2: '-١',
      fullDomains: '3',
    },
  ];

  for (const route of localeRoutes) {
    await viewport(1440, 900, false);
    await navigate(route.url, route.id);
    await instrumentNetwork();

    const empty = await snapshot();
    results.push({ locale: route.id, phase: 'empty-1440', ...empty });
    results.push(await screenshot('tool-066-' + route.id + '-1440-empty.png', 1440));
    if (empty.state !== 'EMPTY') failures.push(route.id + ': empty state ' + empty.state);
    if (empty.title !== route.title) failures.push(route.id + ': title mismatch');
    if (empty.e2Value !== '' || empty.waterValue !== '' || empty.nippleValue !== '' || empty.moodValue !== '' || empty.libidoValue !== '') failures.push(route.id + ': default values present');
    if (empty.fields !== 5 || empty.boxes !== 12) failures.push(route.id + ': field/box count');
    if (JSON.stringify(empty.cores) !== JSON.stringify(['c1', 'c2', 'c3', 'c4', 'c5'])) failures.push(route.id + ': core order');
    if (empty.primary !== '') failures.push(route.id + ': primary shown while empty');
    if (empty.pattern !== 'NOT_AVAILABLE' || empty.score !== 'NOT_AVAILABLE' || empty.band !== 'NOT_AVAILABLE' || empty.clinical !== 'NOT_AVAILABLE') failures.push(route.id + ': empty classification attrs');
    if (empty.reference !== 'NOT_AVAILABLE' || empty.confidence !== 'NOT_ASSESSED') failures.push(route.id + ': empty reference/confidence');
    if (empty.exportDisabled !== true) failures.push(route.id + ': export enabled while empty');
    if (empty.crossHrefsOk !== true) failures.push(route.id + ': cross hrefs');
    if (empty.noUndefinedText !== true) failures.push(route.id + ': undefined text');
    if (empty.noLegacyText !== true) failures.push(route.id + ': legacy text');
    if (empty.overflow !== false) failures.push(route.id + ': overflow');
    if (empty.aiPanelPresent !== false) failures.push(route.id + ': AI panel');
    if (healthApiRequests().length !== 0) failures.push(route.id + ': health API on load');

    await setField('water_retention_score', '2');
    await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'PARTIAL'", 'PARTIAL');
    const partial = await snapshot();
    results.push({ locale: route.id, phase: 'partial-1440', ...partial });
    results.push(await screenshot('tool-066-' + route.id + '-1440-partial.png', 1440));
    if (partial.state !== 'PARTIAL' || partial.primary !== '') failures.push(route.id + ': partial');

    await setField('nipple_sensitivity', 'no');
    await setField('mood_lability_score', '1');
    await setField('libido_impact', 'reduced');
    await setField('e2_level_pg_ml', route.invalidE2);
    await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'INVALID'", 'INVALID');
    const invalid = await snapshot();
    results.push({ locale: route.id, phase: 'invalid-1440', ...invalid });
    results.push(await screenshot('tool-066-' + route.id + '-1440-invalid.png', 1440));
    if (invalid.state !== 'INVALID' || invalid.e2AriaInvalid !== 'true') failures.push(route.id + ': invalid');
    if (!invalid.errorText.includes(route.error)) failures.push(route.id + ': localized error');
    if (invalid.primary !== '') failures.push(route.id + ': primary on invalid');

    await setField('e2_level_pg_ml', route.fullE2);
    await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'FULL'", 'FULL');
    const full = await snapshot();
    results.push({ locale: route.id, phase: 'full-1440', ...full });
    results.push(await screenshot('tool-066-' + route.id + '-1440-full.png', 1440));
    if (full.state !== 'FULL') failures.push(route.id + ': full state');
    if (full.domains !== route.fullDomains) failures.push(route.id + ': domain count ' + full.domains);
    if (full.e2 !== '30') failures.push(route.id + ': E2 context ' + full.e2);
    if (full.pattern !== 'NOT_AVAILABLE' || full.score !== 'NOT_AVAILABLE' || full.band !== 'NOT_AVAILABLE' || full.clinical !== 'NOT_AVAILABLE') failures.push(route.id + ': clinical N/A');
    if (full.reference !== 'NOT_AVAILABLE' || full.confidence !== 'NOT_ASSESSED') failures.push(route.id + ': reference/confidence N/A');
    if (full.exportDisabled !== false) failures.push(route.id + ': export still disabled');
    if (full.noLegacyText !== true) failures.push(route.id + ': full legacy text');
    if (full.crossHrefsOk !== true) failures.push(route.id + ': full cross refs');
    if (healthApiRequests().length !== 0) failures.push(route.id + ': health API on full');
    if (healthExternalRequests().length !== 0) failures.push(route.id + ': health external on full');

    await setWhatIf('0');
    const whatIf = await snapshot();
    results.push({ locale: route.id, phase: 'whatif-1440', ...whatIf });
    results.push(await screenshot('tool-066-' + route.id + '-1440-whatif.png', 1440));
    if (!whatIf.whatIf.includes('2 / 4')) failures.push(route.id + ': what-if values ' + whatIf.whatIf);

    await viewport(390, 844, true);
    const mobileFull = await snapshot();
    results.push({ locale: route.id, phase: 'full-390', ...mobileFull });
    results.push(await screenshot('tool-066-' + route.id + '-390-full.png', 390));
    if (mobileFull.overflow !== false) failures.push(route.id + ': mobile full overflow');

    await navigate(route.url, route.id);
    const mobileEmpty = await snapshot();
    results.push({ locale: route.id, phase: 'empty-390', ...mobileEmpty });
    results.push(await screenshot('tool-066-' + route.id + '-390-empty.png', 390));
    if (mobileEmpty.state !== 'EMPTY' || mobileEmpty.overflow !== false) failures.push(route.id + ': mobile empty');
  }

  if (consoleErrors.length > 0) failures.push('console errors: ' + consoleErrors.length);
  const snapshots = results.filter((entry) => entry.type !== 'screenshot');
  const screenshots = results.filter((entry) => entry.type === 'screenshot');
  const summary = {
    generatedAt: new Date().toISOString(),
    base: BASE,
    consoleErrors,
    networkRequests: networkLog.length,
    healthApiRequests: healthApiRequests().length,
    healthExternalRequests: healthExternalRequests().length,
    snapshots: snapshots.length,
    screenshots: screenshots.length,
    failures,
    ok: failures.length === 0,
  };
  fs.writeFileSync(path.join(OUT, 'browser-evidence.json'), JSON.stringify({ summary, results: snapshots, screenshots }, null, 2));
  console.log(JSON.stringify(summary, null, 2));
  process.exit(failures.length > 0 ? 1 : 0);
}

main().catch((error) => { console.error(error); process.exit(1); });
