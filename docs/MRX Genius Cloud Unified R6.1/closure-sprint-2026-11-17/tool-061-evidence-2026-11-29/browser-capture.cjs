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
    for (let i = 0; i < 100; i += 1) {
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

  async function navigate(url, locale) {
    networkLog.length = 0;
    await send('Network.clearBrowserCookies');
    await send('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' });
    await send('Network.setCookie', { name: 'mrx_locale', value: locale, url: BASE, path: '/' });
    await send('Page.navigate', { url });
    await waitFor("document.readyState === 'complete'", 'document complete');
    await waitFor("!!document.querySelector('[data-r6-field=\"weekly_shed_counts\"]')", 'tool inputs');
    await sleep(400);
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

  async function fillEn() {
    await evaluate(`(() => {
      const set = (name, value) => {
        const el = document.querySelector('[data-r6-field="' + name + '"]');
        if (!el) throw new Error('missing ' + name);
        const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype
          : el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      };
      set('weekly_shed_counts', '30, 40, 50');
      set('norwood_stage', 'unknown');
      return true;
    })()`);
    await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'FULL'", 'FULL state');
    await sleep(300);
  }

  async function fillAr() {
    await evaluate(`(() => {
      const set = (name, value) => {
        const el = document.querySelector('[data-r6-field="' + name + '"]');
        if (!el) throw new Error('missing ' + name);
        const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype
          : el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      };
      set('weekly_shed_counts', '30، 40، 50');
      set('norwood_stage', 'unknown');
      return true;
    })()`);
    await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'FULL'", 'FULL state AR');
    await sleep(300);
  }

  async function setScenario(value) {
    await evaluate(`(() => {
      const el = document.querySelector('#tool-061-whatif-count');
      if (!el) throw new Error('missing what-if');
      const proto = HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, String(${JSON.stringify(value)}));
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    })()`);
    await waitFor("!!document.querySelector('[data-r6-whatif-result=\"true\"]')", 'what-if result');
    await sleep(200);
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
        blanks: fields.map((el) => el.value),
        boxes: boxes.length,
        boxNumbers: boxes.map((el) => el.getAttribute('data-r6-box')),
        cores,
        fields: fields.length,
        primary: val('[data-r6-primary="average"]'),
        entries: val('[data-r6-entries]'),
        range: val('[data-r6-range]'),
        change: val('[data-r6-change]'),
        direction: val('[data-r6-direction]'),
        stageRecord: val('[data-r6-stage-record]'),
        trend: val('[data-r6-trend="NOT_AVAILABLE"]'),
        stage: val('[data-r6-stage="NOT_AVAILABLE"]'),
        clinical: val('[data-r6-clinical="NOT_AVAILABLE"]'),
        dht: val('[data-r6-dht="NOT_AVAILABLE"]'),
        history: document.querySelector('[data-r6-box="11"]')?.innerText || '',
        whatIf: document.querySelector('[data-r6-whatif-result="true"]')?.innerText || '',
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
          .some(([key, value]) => /shed|norwood|hair|weekly|tool-061/i.test(key + ' ' + value)),
        aiPanelPresent: /AI results explainer|مساعد تفسير النتائج/.test(document.body.innerText),
        exportDisabled: document.querySelector('[data-r6-action="export"]')?.disabled,
      };
    })()`);
  }

  const results = [];
  const localeRoutes = [
    {
      id: 'en',
      url: BASE + '/smarttools/medical-monitoring/tool-061-hair-loss-tracker',
      title: 'Hair Loss Tracker',
      stateTitle: 'Descriptive result',
      primary: '40.0',
      direction: 'Increased',
      history: 'History is unavailable in this build.',
      scenario: '43.3',
      scenarioCopy: 'not a prediction',
      trend: 'NOT AVAILABLE',
      fill: fillEn,
    },
    {
      id: 'ar',
      url: BASE + '/ar/smarttools/medical-monitoring/tool-061-hair-loss-tracker',
      title: 'متتبع تساقط الشعر',
      stateTitle: 'نتيجة وصفية',
      primary: '40.0',
      direction: 'زاد',
      history: 'السجل غير متاح في هذا الإصدار.',
      scenario: '43.3',
      scenarioCopy: 'ليس تنبؤاً',
      trend: 'غير متاح',
      fill: fillAr,
    },
  ];

  for (const locale of localeRoutes) {
    await viewport(1280, 900, false);
    await navigate(locale.url, locale.id);
    await instrumentNetwork();
    const empty = await snapshot();
    results.push({
      locale: locale.id, phase: 'empty-1280', ...empty,
      apiRequests: apiRequests(), externalRequests: externalRequests(),
      titleOk: empty.title === locale.title,
      stateOk: empty.state === 'EMPTY',
      blanksOk: empty.blanks.every((value) => value === ''),
      boxesOk: empty.boxes === 12 && new Set(empty.boxNumbers).size === 12,
      coresOk: JSON.stringify(empty.cores) === JSON.stringify(['c1', 'c2', 'c3', 'c4', 'c5']),
      fieldsOk: empty.fields === 2,
      noStaleDht: !empty.text.includes('DHT-linked'),
      noSaveControls: !/Save to Bio-Dashboard|AI context/i.test(empty.text),
      noAiPanel: empty.aiPanelPresent === false,
      noApiOnLoad: apiRequests().length === 0,
      noExternalOnLoad: externalRequests().length === 0,
    });
    results.push(await screenshot('tool-061-' + locale.id + '-1280-empty.png', 1280));

    await locale.fill();
    const full = await snapshot();
    results.push({
      locale: locale.id, phase: 'full-1280', ...full,
      apiRequests: apiRequests(), externalRequests: externalRequests(),
      titleOk: full.title === locale.title,
      stateOk: full.state === 'FULL',
      stateTitleOk: full.stateTitle === locale.stateTitle,
      primaryOk: full.primary.includes(locale.primary),
      entriesOk: full.entries === '3',
      rangeOk: full.range === '30–50',
      changeOk: full.change === '+20.0',
      directionOk: full.direction === locale.direction,
      trendOk: full.trend.includes(locale.trend),
      historyOk: full.history.includes(locale.history),
      boxesOk: full.boxes === 12,
      coresOk: JSON.stringify(full.cores) === JSON.stringify(['c1', 'c2', 'c3', 'c4', 'c5']),
      noClinicalClaim: !/Estimated DHT|normal range|accelerated shedding|dermatologist referral/i.test(full.text),
      noDose: !/\b\d+(?:\.\d+)?\s*mg\b/i.test(full.text),
      noNetworkDuringFill: full.net.length === 0,
      noApiAfterFill: apiRequests().length === 0,
      noExternalAfterFill: externalRequests().length === 0,
      noAiPanelAfterFill: full.aiPanelPresent === false,
      noHealthStorage: full.healthStorageLeak === false,
      noOverflow: full.overflow === false,
      exportEnabled: full.exportDisabled === false,
    });
    results.push(await screenshot('tool-061-' + locale.id + '-1280-full.png', 1280));

    await setScenario('60');
    const whatIf = await snapshot();
    results.push({
      locale: locale.id, phase: 'what-if-1280', ...whatIf,
      apiRequests: apiRequests(), externalRequests: externalRequests(),
      scenarioOk: whatIf.whatIf.includes(locale.scenario) && whatIf.whatIf.includes(locale.scenarioCopy),
      boxesOk: whatIf.boxes === 12,
      noNetwork: whatIf.net.length === 0,
      noApi: apiRequests().length === 0,
    });
    results.push(await screenshot('tool-061-' + locale.id + '-1280-whatif.png', 1280));

    await send('Page.reload', { ignoreCache: true });
    await waitFor("document.readyState === 'complete'", 'reload complete');
    await waitFor("!!document.querySelector('[data-r6-field=\"weekly_shed_counts\"]')", 'reload inputs');
    await sleep(400);
    const reload = await snapshot();
    results.push({
      locale: locale.id, phase: 'reload-1280', ...reload,
      apiRequests: apiRequests(), externalRequests: externalRequests(),
      stateOk: reload.state === 'EMPTY',
      blanksOk: reload.blanks.every((value) => value === ''),
      noPrimary: reload.primary === '',
      boxesOk: reload.boxes === 12,
      noNetworkOnReload: reload.net.length === 0,
      noApiOnReload: apiRequests().length === 0,
      noAiPanelOnReload: reload.aiPanelPresent === false,
    });

    await viewport(393, 851, true);
    await navigate(locale.url, locale.id);
    const mobile = await snapshot();
    results.push({
      locale: locale.id, phase: 'empty-393', ...mobile,
      apiRequests: apiRequests(), externalRequests: externalRequests(),
      stateOk: mobile.state === 'EMPTY',
      blanksOk: mobile.blanks.every((value) => value === ''),
      boxesOk: mobile.boxes === 12,
      noOverflow: mobile.overflow === false,
      widthOk: mobile.width === 393,
      noAiPanelMobile: mobile.aiPanelPresent === false,
      noApiMobile: apiRequests().length === 0,
    });
    results.push(await screenshot('tool-061-' + locale.id + '-393-empty.png', 393));
  }

  fs.writeFileSync(path.join(OUT, 'browser-evidence.json'), JSON.stringify({ results, consoleErrors }, null, 2));
  const summary = results.map((entry) => entry.phase ? ({
    locale: entry.locale, phase: entry.phase, state: entry.state, boxes: entry.boxes,
    width: entry.width, scrollWidth: entry.scrollWidth, overflow: entry.overflow,
    primary: entry.primary, net: entry.net.length,
  }) : ({ locale: entry.locale, phase: 'screenshot', file: entry.file, width: entry.width, height: entry.height }));
  console.log(JSON.stringify({ summary, consoleErrors }, null, 2));
  socket.close();
}

main().catch((error) => { console.error(error); process.exit(1); });
