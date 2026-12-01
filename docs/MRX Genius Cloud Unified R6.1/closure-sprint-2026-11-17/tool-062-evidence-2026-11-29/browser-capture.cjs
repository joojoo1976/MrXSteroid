const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const OUT = process.env.OUT_DIR;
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
      const request = message.params.request;
      networkLog.push({ url: request.url, method: request.method, type: message.params.type, postData: request.postData ?? null });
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
    for (let i = 0; i < 120; i += 1) {
      if (await evaluate(expression)) return;
      await sleep(100);
    }
    throw new Error('timeout waiting for ' + label);
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');

  const apiRequests = () => networkLog.filter((entry) => entry.url.includes('/api/')).map((entry) => ({ url: entry.url, method: entry.method, postData: entry.postData }));
  const externalRequests = () => networkLog.filter((entry) => !entry.url.startsWith(BASE) && !entry.url.startsWith('data:') && !entry.url.startsWith('blob:')).map((entry) => entry.url);
  const healthApiRequests = () => apiRequests().filter((entry) => /psa|prostate|tool-?062|health-data|shed|hair/i.test(entry.url + ' ' + (entry.postData || '')));
  const healthExternalRequests = () => externalRequests().filter((url) => /psa|prostate|tool-?062|health-data/i.test(url));

  async function navigate(url, locale) {
    networkLog.length = 0;
    await send('Network.clearBrowserCookies');
    await send('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' });
    await send('Network.setCookie', { name: 'mrx_locale', value: locale, url: BASE, path: '/' });
    await send('Page.navigate', { url });
    await waitFor("document.readyState === 'complete'", 'document complete');
    await waitFor("!!document.querySelector('[data-r6-field=\"current_psa_ng_ml\"]')", 'tool inputs');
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
    return { file, width, height };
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
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, ${JSON.stringify(value)});
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    })()`);
    await sleep(250);
  }

  async function setScenario(value) {
    await evaluate(`(() => {
      const el = document.querySelector('#tool-062-whatif-value');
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
      const net = window.__r6Net || [];
      const storage = window.__r6Storage || {};
      return {
        url: location.href,
        lang: document.documentElement.lang,
        dir: main?.getAttribute('dir'),
        title: document.querySelector('h1')?.textContent,
        state: document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state'),
        stateTitle: document.querySelector('[data-r6-state] h2')?.textContent,
        stateText: document.querySelector('[data-r6-state]')?.innerText || '',
        blanks: fields.map((el) => el.value),
        fields: fields.length,
        boxes: boxes.length,
        boxNumbers: boxes.map((el) => el.getAttribute('data-r6-box')),
        cores,
        primary: val('[data-r6-primary="difference"]'),
        primaryCurrent: val('[data-r6-primary="current"]'),
        geniusPrimary: val('[data-r6-primary="genius-difference"]'),
        current: val('[data-r6-current]'),
        previous: val('[data-r6-previous]'),
        percent: val('[data-r6-percent]'),
        direction: val('[data-r6-direction]'),
        geniusPercent: val('[data-r6-genius-percent]'),
        clinical: val('[data-r6-clinical="NOT_AVAILABLE"]'),
        risk: val('[data-r6-risk="NOT_AVAILABLE"]'),
        screening: val('[data-r6-screening="NOT_AVAILABLE"]'),
        velocity: val('[data-r6-velocity="NOT_AVAILABLE"]'),
        reference: val('[data-r6-reference="NOT_AVAILABLE"]'),
        confidence: val('[data-r6-confidence="NOT_ASSESSED"]'),
        comparability: val('[data-r6-comparability="NOT_ASSESSED"]'),
        errorText: document.querySelector('[role="alert"]')?.textContent || '',
        currentAriaInvalid: document.querySelector('[data-r6-field="current_psa_ng_ml"]')?.getAttribute('aria-invalid'),
        history: document.querySelector('[data-r6-box="11"]')?.innerText || '',
        feedback: document.querySelector('[data-r6-box="12"]')?.innerText || '',
        whatIf: document.querySelector('[data-r6-whatif-result="true"]')?.innerText || '',
        crossHrefs: [...document.querySelectorAll('[data-r6-box="8"] a')].map((a) => a.getAttribute('href') || ''),
        crossHrefsOk: [...document.querySelectorAll('[data-r6-box="8"] a')].length === 2
          && [...document.querySelectorAll('[data-r6-box="8"] a')].every((a) => /^\\/smarttools\\/[a-z-]+\\/tool-\\d{3}-[a-z0-9-]+$/.test(a.getAttribute('href') || '')),
        noUndefinedText: !/\\bundefined\\b/.test(document.body.innerText),
        text: document.body.innerText,
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        width: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        net,
        storage,
        local: localStorage.length,
        session: sessionStorage.length,
        cookie: document.cookie,
        localEntries: Object.fromEntries(Object.keys(localStorage).map((key) => [key, localStorage.getItem(key)])),
        sessionEntries: Object.fromEntries(Object.keys(sessionStorage).map((key) => [key, sessionStorage.getItem(key)])),
        healthStorageLeak: [...Object.entries(localStorage), ...Object.entries(sessionStorage)]
          .some(([key, value]) => /psa|prostate|tool-062|current_psa/i.test(key + ' ' + value)),
        aiPanelPresent: /AI results explainer|مساعد تفسير النتائج/.test(document.body.innerText),
        exportDisabled: document.querySelector('[data-r6-action="export"]')?.disabled,
      };
    })()`);
  }

  const results = [];
  const localeRoutes = [
    {
      id: 'en',
      url: BASE + '/smarttools/medical-monitoring/tool-062-prostate-health-manager',
      title: 'Prostate Health Manager',
      stateTitle: 'Descriptive arithmetic',
      primary: '+0.600',
      percent: '+21.4%',
      direction: 'Higher',
      scenario: '1.600',
      scenarioCopy: 'No clinical meaning is added.',
      error: 'Use a plain decimal number only',
      clinical: 'NOT_AVAILABLE',
    },
    {
      id: 'ar',
      url: BASE + '/ar/smarttools/medical-monitoring/tool-062-prostate-health-manager',
      title: 'مدير صحة البروستاتا',
      stateTitle: 'حساب وصفي',
      primary: '+0.600',
      percent: '+21.4%',
      direction: 'أعلى',
      scenario: '1.600',
      scenarioCopy: 'لا يُضاف معنى سريري.',
      error: 'استخدم رقماً عشرياً بسيطاً',
      clinical: 'NOT_AVAILABLE',
    },
  ];

  for (const locale of localeRoutes) {
    let baselineStorage = { local: 0, session: 0 };
    await viewport(1440, 900, false);
    await navigate(locale.url, locale.id);
    await instrumentNetwork();
    const empty = await snapshot();
    baselineStorage = empty.storage || { local: 0, session: 0 };
    results.push({
      locale: locale.id, phase: 'empty-1440', ...empty,
      apiRequests: apiRequests(), externalRequests: externalRequests(),
      titleOk: empty.title === locale.title,
      stateOk: empty.state === 'EMPTY',
      blanksOk: empty.blanks.every((value) => value === ''),
      fieldsOk: empty.fields === 2,
      boxesOk: empty.boxes === 12 && new Set(empty.boxNumbers).size === 12,
      coresOk: JSON.stringify(empty.cores) === JSON.stringify(['c1', 'c2', 'c3', 'c4', 'c5']),
      noPrimary: empty.primary === '' && empty.primaryCurrent === '',
      noOldLabels: !/Age-specific ceiling|PSA band|Notably elevated|Above age ceiling|rapid_psa_rise/i.test(empty.stateText),
      noSaveControls: !/Save to Bio-Dashboard|AI context/i.test(empty.text),
      noAiPanel: empty.aiPanelPresent === false,
      noHealthApiOnLoad: healthApiRequests().length === 0,
      noHealthExternalOnLoad: healthExternalRequests().length === 0,
      noHealthStorage: empty.healthStorageLeak === false,
    });
    results.push(await screenshot('tool-062-' + locale.id + '-1440-empty.png', 1440));

    await setField('previous_psa_ng_ml', locale.id === 'ar' ? '٢٫٨' : '2.8');
    await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'PARTIAL'", 'PARTIAL state');
    const partial = await snapshot();
    results.push({
      locale: locale.id, phase: 'partial-1440', ...partial,
      stateOk: partial.state === 'PARTIAL',
      noPrimary: partial.primary === '' && partial.primaryCurrent === '',
      boxesOk: partial.boxes === 12,
      noNetwork: partial.net.length === 0,
      noHealthApi: healthApiRequests().length === 0,
    });
    results.push(await screenshot('tool-062-' + locale.id + '-1440-partial.png', 1440));

    await setField('current_psa_ng_ml', 'abc');
    await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'INVALID'", 'INVALID state');
    const invalid = await snapshot();
    results.push({
      locale: locale.id, phase: 'invalid-1440', ...invalid,
      stateOk: invalid.state === 'INVALID',
      ariaOk: invalid.currentAriaInvalid === 'true',
      errorOk: invalid.errorText.includes(locale.error),
      noPrimary: invalid.primary === '' && invalid.primaryCurrent === '',
      boxesOk: invalid.boxes === 12,
      noNetwork: invalid.net.length === 0,
    });
    results.push(await screenshot('tool-062-' + locale.id + '-1440-invalid.png', 1440));

    await setField('current_psa_ng_ml', locale.id === 'ar' ? '٣٫٤' : '3.4');
    await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'FULL'", 'FULL state');
    const full = await snapshot();
    results.push({
      locale: locale.id, phase: 'full-1440', ...full,
      apiRequests: apiRequests(), externalRequests: externalRequests(),
      stateOk: full.state === 'FULL',
      stateTitleOk: full.stateTitle === locale.stateTitle,
      primaryOk: full.primary.includes(locale.primary),
      geniusPrimaryOk: full.geniusPrimary.includes(locale.primary),
      currentOk: full.current.includes('3.4'),
      previousOk: full.previous.includes('2.8'),
      percentOk: full.percent.includes(locale.percent) && full.geniusPercent.includes(locale.percent),
      directionOk: full.direction.includes(locale.direction),
      clinicalOk: full.clinical.includes(locale.clinical),
      riskOk: full.risk.includes(locale.clinical),
      screeningOk: full.screening.includes(locale.clinical),
      velocityOk: full.velocity.includes(locale.clinical),
      referenceOk: full.reference.includes(locale.clinical),
      confidenceOk: full.confidence.includes('NOT_ASSESSED'),
      comparabilityOk: full.comparability.includes('NOT_ASSESSED'),
      historyOk: /unavailable|غير متاح|NOT_AVAILABLE/i.test(full.history),
      feedbackOk: /NOT_AVAILABLE|غير متاح/i.test(full.feedback),
      boxesOk: full.boxes === 12,
      coresOk: JSON.stringify(full.cores) === JSON.stringify(['c1', 'c2', 'c3', 'c4', 'c5']),
      noOldLabels: !/Age-specific ceiling|PSA band|Notably elevated|Above age ceiling|rapid_psa_rise/i.test(full.stateText),
      noClinicalClaim: !/Estimated DHT|normal range|accelerated shedding|dermatologist referral/i.test(full.text),
      noDose: !/\b\d+(?:\.\d+)?\s*mg\b/i.test(full.text),
      noNetworkDuringFill: full.net.length === 0,
      noHealthApiAfterFill: healthApiRequests().length === 0,
      noHealthExternalAfterFill: healthExternalRequests().length === 0,
      noAiPanelAfterFill: full.aiPanelPresent === false,
      noHealthStorage: full.healthStorageLeak === false,
      noOverflow: full.overflow === false,
      exportEnabled: full.exportDisabled === false,
    });
    results.push(await screenshot('tool-062-' + locale.id + '-1440-full.png', 1440));

    await setScenario('4.4');
    const whatIf = await snapshot();
    results.push({
      locale: locale.id, phase: 'what-if-1440', ...whatIf,
      scenarioOk: whatIf.whatIf.includes(locale.scenario) && whatIf.whatIf.includes(locale.scenarioCopy),
      boxesOk: whatIf.boxes === 12,
      noNetwork: whatIf.net.length === 0,
      noHealthApi: healthApiRequests().length === 0,
    });
    results.push(await screenshot('tool-062-' + locale.id + '-1440-whatif.png', 1440));

    await send('Page.reload', { ignoreCache: true });
    await waitFor("document.readyState === 'complete'", 'reload complete');
    await waitFor("!!document.querySelector('[data-r6-field=\"current_psa_ng_ml\"]')", 'reload inputs');
    await sleep(500);
    const reload = await snapshot();
    results.push({
      locale: locale.id, phase: 'reload-1440', ...reload,
      stateOk: reload.state === 'EMPTY',
      blanksOk: reload.blanks.every((value) => value === ''),
      noPrimary: reload.primary === '' && reload.primaryCurrent === '',
      boxesOk: reload.boxes === 12,
      noNewStorage: reload.healthStorageLeak === false && reload.session === 0,
      noAiPanelOnReload: reload.aiPanelPresent === false,
    });

    await viewport(390, 851, true);
    await navigate(locale.url, locale.id);
    await instrumentNetwork();
    const mobileEmpty = await snapshot();
    results.push({
      locale: locale.id, phase: 'empty-390', ...mobileEmpty,
      apiRequests: apiRequests(), externalRequests: externalRequests(),
      stateOk: mobileEmpty.state === 'EMPTY',
      blanksOk: mobileEmpty.blanks.every((value) => value === ''),
      boxesOk: mobileEmpty.boxes === 12,
      noOverflow: mobileEmpty.overflow === false,
      widthOk: mobileEmpty.width === 390,
      noAiPanelMobile: mobileEmpty.aiPanelPresent === false,
      noHealthApiMobile: healthApiRequests().length === 0,
    });
    results.push(await screenshot('tool-062-' + locale.id + '-390-empty.png', 390));

    await setField('current_psa_ng_ml', locale.id === 'ar' ? '٣٫٤' : '3.4');
    await setField('previous_psa_ng_ml', locale.id === 'ar' ? '٢٫٨' : '2.8');
    await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'FULL'", 'mobile FULL');
    const mobileFull = await snapshot();
    results.push({
      locale: locale.id, phase: 'full-390', ...mobileFull,
      stateOk: mobileFull.state === 'FULL',
      primaryOk: mobileFull.primary.includes(locale.primary),
      boxesOk: mobileFull.boxes === 12,
      noOverflow: mobileFull.overflow === false,
      widthOk: mobileFull.width === 390,
      noNetwork: mobileFull.net.length === 0,
      exportEnabled: mobileFull.exportDisabled === false,
    });
    results.push(await screenshot('tool-062-' + locale.id + '-390-full.png', 390));
  }

  fs.writeFileSync(path.join(OUT, 'browser-evidence.json'), JSON.stringify({ results, consoleErrors }, null, 2));
  const summary = results.map((entry) => entry.phase ? ({
    locale: entry.locale, phase: entry.phase, state: entry.state, boxes: entry.boxes,
    width: entry.width, scrollWidth: entry.scrollWidth, overflow: entry.overflow,
    primary: entry.primary || entry.primaryCurrent, net: entry.net.length,
  }) : ({ locale: entry.locale, phase: 'screenshot', file: entry.file, width: entry.width, height: entry.height }));
  console.log(JSON.stringify({ summary, consoleErrors }, null, 2));
  const undefinedText = results.filter((entry) => entry.text && /\bundefined\b/.test(entry.text));
  const badCrossHrefs = results.filter((entry) => entry.crossHrefs && !entry.crossHrefsOk);
  if (undefinedText.length || badCrossHrefs.length) {
    console.error(JSON.stringify({
      undefinedText: undefinedText.map((entry) => entry.phase),
      badCrossHrefs: badCrossHrefs.map((entry) => entry.phase),
    }));
    process.exitCode = 1;
  }
  socket.close();
}

main().catch((error) => { console.error(error); process.exit(1); });
