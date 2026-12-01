const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const OUT = process.env.OUT_DIR;
if (!OUT) throw new Error('OUT_DIR is required');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:3104';
const DEBUG = 'http://127.0.0.1:9223';
const COMMIT = process.env.COMMIT || 'd04a0de593f9c75a66fa4ffb3632a48321406f77';
const BUILD_ID = process.env.BUILD_ID || 'WZXfgROOD5k_r0OyM7wGy';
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
    for (let i = 0; i < 240; i += 1) {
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
    return text.includes('tool-068') || text.includes('gynecomastia') || text.includes('tenderness') || text.includes('lump_size') || text.includes('duration_weeks') || text.includes('galactorrhea') || text.includes('prolactin') || text.includes('/api/ai');
  });

  async function navigate(url, locale) {
    networkLog.length = 0;
    await send('Network.clearBrowserCookies');
    await send('Storage.clearDataForOrigin', { origin: BASE, storageTypes: 'all' });
    await send('Network.setCookie', { name: 'mrx_locale', value: locale, url: BASE, path: '/' });
    await send('Page.navigate', { url });
    await waitFor("document.readyState === 'complete'", 'document complete');
    await waitFor("!!document.querySelector('[data-r6-field=\"tenderness\"]')", '068 input');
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
    return { type: 'screenshot', file, width, height };
  }

  async function answer(field, value) {
    await evaluate("(() => { const el = document.querySelector('[data-r6-field=\"" + field + "\"] [data-r6-value=\"" + value + "\"]'); if (!el) throw new Error('missing answer'); el.click(); return true; })()");
    await sleep(300);
  }

  async function setInput(name, value) {
    await evaluate("(() => { const el = document.querySelector('[data-r6-input=\"" + name + "\"]'); if (!el) throw new Error('missing input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, " + JSON.stringify(value) + "); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true; })()");
    await sleep(350);
  }

  const SNAP = `(() => {
    const at = (s, n) => document.querySelector(s)?.getAttribute(n) || '';
    const group = (n) => document.querySelector('[data-r6-field="' + n + '"]');
    const active = (n) => group(n)?.querySelector('[aria-pressed="true"]')?.getAttribute('data-r6-value') || '';
    const boxes = [...document.querySelectorAll('[data-r6-box]')];
    const text = document.body.innerText;
    const cross = [...document.querySelectorAll('[data-r6-box="8"] a')].map((a) => a.getAttribute('href') || '');
    const entries = [...Object.entries(localStorage), ...Object.entries(sessionStorage)];
    const forbidden = ['early-budding', 'progressive-glandular', 'established-fibrotic', 'moderate-risk', 'subclinical-sensitivity', 'clinical_evaluation_advised', 'fibrotic_tissue_rarely', 'prolactin_co_factor', 'Simon'].filter((token) => text.includes(token));
    return {
      url: location.href, lang: document.documentElement.lang, dir: document.querySelector('main')?.getAttribute('dir'),
      title: document.querySelector('h1')?.textContent, state: at('[data-r6-state]', 'data-r6-state'),
      fields: document.querySelectorAll('[data-r6-field]').length, inputs: document.querySelectorAll('[data-r6-input]').length,
      tenderness: active('tenderness'), lump: active('lump'), visible: active('visible'), galactorrhea: active('galactorrhea'), prolactin: active('prolactin'),
      duration: document.querySelector('[data-r6-input="duration"]')?.value || '', size: document.querySelector('[data-r6-input="lumpSize"]')?.value || '',
      boxes: boxes.length, boxNumbers: boxes.map((el) => el.getAttribute('data-r6-box')), cores: [...document.querySelectorAll('[data-core]')].map((el) => el.getAttribute('data-core')),
      lumpAttr: at('[data-r6-lump]', 'data-r6-lump'), sizeAttr: at('[data-r6-size]', 'data-r6-size'), durationAttr: at('[data-r6-duration]', 'data-r6-duration'),
      tendernessAttr: at('[data-r6-tenderness]', 'data-r6-tenderness'), visibleAttr: at('[data-r6-visible]', 'data-r6-visible'), galactorrheaAttr: at('[data-r6-galactorrhea]', 'data-r6-galactorrhea'), prolactinAttr: at('[data-r6-prolactin]', 'data-r6-prolactin'),
      stage: at('[data-r6-stage]', 'data-r6-stage'), fibrosis: at('[data-r6-fibrosis]', 'data-r6-fibrosis'), clinical: at('[data-r6-clinical]', 'data-r6-clinical'), escalation: at('[data-r6-escalation]', 'data-r6-escalation'), warnings: at('[data-r6-warnings]', 'data-r6-warnings'), reference: at('[data-r6-reference]', 'data-r6-reference'), confidence: at('[data-r6-confidence]', 'data-r6-confidence'),
      errorText: document.querySelector('[role="alert"]')?.textContent || '', durationInvalid: document.querySelector('[data-r6-input="duration"]')?.getAttribute('aria-invalid'),
      crossHrefs: cross, crossHrefsOk: cross.length === 2 && cross.includes('/smarttools/hormonal-health/tool-067-estrogen-balance-calculator') && cross.includes('/smarttools/medical-monitoring/tool-069-detoxification-optimizer'),
      exportDisabled: document.querySelector('[data-r6-action="export"]')?.disabled,
      local: localStorage.length, session: sessionStorage.length, localKeys: Object.keys(localStorage), sessionKeys: Object.keys(sessionStorage),
      healthStorageLeak: entries.some(([k, v]) => /tool-068|gynecomastia|tenderness|lump_size|duration_weeks|galactorrhea|prolactin/i.test(k + ' ' + v)),
      aiPanel: /AI results explainer|مساعد تفسير النتائج/.test(text), undefinedText: text.includes('undefined'), forbiddenHits: forbidden,
      nolumpAttrs: text.includes('NOT PROVIDED') || at('[data-r6-size]', 'data-r6-size') === 'NOT_PROVIDED',
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth, width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth,
      textSample: text.slice(0, 2500)
    };
  })()`;

  const results = [];
  const failures = [];
  const locales = [
    { id: 'en', base: BASE + '/smarttools/medical-monitoring/tool-068-gynecomastia-tracker', title: 'Gynecomastia Tracker', error: 'whole number' },
    { id: 'ar', base: BASE + '/ar/smarttools/medical-monitoring/tool-068-gynecomastia-tracker', title: 'متتبع التثدي', error: 'عددًا صحيحًا' },
  ];
  const devices = [
    { id: '1440', width: 1440, height: 1200, mobile: false },
    { id: '390', width: 390, height: 844, mobile: true },
  ];

  const check = (phase, cond, message) => { if (!cond) failures.push(phase + ': ' + message); };

  for (const locale of locales) {
    for (const device of devices) {
      await viewport(device.width, device.height, device.mobile);
      await navigate(locale.base, locale.id);
      const prefix = locale.id + '/' + device.id;
      const shot = async (phase, snap) => {
        const entry = await screenshot('tool-068-' + locale.id + '-' + device.id + '-' + phase + '.png', device.width);
        results.push({ locale: locale.id, device: device.id, phase, ...entry, snapshot: snap });
      };

      let s = await evaluate(SNAP);
      await shot('empty', s);
      check(prefix + '/empty', s.state === 'EMPTY', 'state ' + s.state);
      check(prefix + '/empty', s.fields === 5 && s.inputs === 2, 'field/input count ' + s.fields + '/' + s.inputs);
      check(prefix + '/empty', s.tenderness === 'unanswered' && s.lump === 'unanswered' && s.visible === 'unanswered' && s.galactorrhea === 'unanswered' && s.prolactin === 'unanswered', 'non-blank answers');
      check(prefix + '/empty', s.duration === '' && s.size === '', 'non-blank numeric defaults');
      check(prefix + '/empty', s.boxes === 12 && s.cores.join(',') === 'c1,c2,c3,c4,c5', 'genius boxes/cores');
      check(prefix + '/empty', s.exportDisabled === true, 'export enabled while empty');
      check(prefix + '/empty', s.lumpAttr === '' && s.durationAttr === '' && s.sizeAttr === '', 'result shown while empty');
      check(prefix + '/empty', s.title === locale.title, 'title ' + s.title);
      check(prefix + '/empty', s.crossHrefsOk, 'cross links ' + JSON.stringify(s.crossHrefs));
      check(prefix + '/empty', !s.aiPanel && !s.undefinedText && s.forbiddenHits.length === 0, 'ai/undefined/forbidden');
      check(prefix + '/empty', !s.healthStorageLeak && s.session === 0, 'health storage leak');
      check(prefix + '/empty', !s.overflow, 'horizontal overflow ' + s.scrollWidth + '/' + s.width);

      await answer('tenderness', 'yes');
      await waitFor("!!document.querySelector('[data-r6-state=\"PARTIAL\"]')", 'partial');
      s = await evaluate(SNAP);
      await shot('partial', s);
      check(prefix + '/partial', s.state === 'PARTIAL', 'state ' + s.state);
      check(prefix + '/partial', s.tenderness === 'yes', 'tenderness not recorded');
      check(prefix + '/partial', s.lumpAttr === '' && s.durationAttr === '', 'result shown while partial');
      check(prefix + '/partial', s.exportDisabled === true, 'export enabled while partial');

      await setInput('duration', '2.5');
      await waitFor("!!document.querySelector('[data-r6-state=\"INVALID\"]')", 'invalid');
      s = await evaluate(SNAP);
      await shot('invalid', s);
      check(prefix + '/invalid', s.state === 'INVALID', 'state ' + s.state);
      check(prefix + '/invalid', s.errorText.includes(locale.error), 'error ' + s.errorText);
      check(prefix + '/invalid', s.durationInvalid === 'true', 'aria-invalid ' + s.durationInvalid);
      check(prefix + '/invalid', s.lumpAttr === '', 'result shown while invalid');
      check(prefix + '/invalid', s.exportDisabled === true, 'export enabled while invalid');

      await setInput('duration', '12');
      await answer('lump', 'yes');
      await answer('visible', 'yes');
      await answer('galactorrhea', 'no');
      await answer('prolactin', 'no');
      await setInput('lumpSize', '2.5');
      await waitFor("!!document.querySelector('[data-r6-state=\"FULL\"]')", 'full');
      s = await evaluate(SNAP);
      await shot('full', s);
      check(prefix + '/full', s.state === 'FULL', 'state ' + s.state);
      check(prefix + '/full', s.lumpAttr === 'yes' && s.sizeAttr === '2.5' && s.durationAttr === '12', 'observation attrs ' + [s.lumpAttr, s.sizeAttr, s.durationAttr].join('/'));
      check(prefix + '/full', s.tendernessAttr === 'yes' && s.visibleAttr === 'yes' && s.galactorrheaAttr === 'no' && s.prolactinAttr === 'no', 'self-report attrs');
      check(prefix + '/full', s.stage === 'NOT_AVAILABLE' && s.fibrosis === 'NOT_AVAILABLE' && s.clinical === 'NOT_AVAILABLE', 'stage/fibrosis/clinical not N/A');
      check(prefix + '/full', s.escalation === 'NOT_AVAILABLE' && s.warnings === 'NOT_AVAILABLE' && s.reference === 'NOT_AVAILABLE' && s.confidence === 'NOT_ASSESSED', 'warning/reference/confidence not N/A');
      check(prefix + '/full', s.exportDisabled === false, 'export still disabled');
      check(prefix + '/full', s.errorText === '', 'unexpected error ' + s.errorText);
      check(prefix + '/full', s.crossHrefsOk, 'cross links');
      check(prefix + '/full', !s.aiPanel && !s.undefinedText && s.forbiddenHits.length === 0, 'ai/undefined/forbidden ' + JSON.stringify(s.forbiddenHits));
      check(prefix + '/full', !s.healthStorageLeak && s.session === 0, 'health storage leak');
      check(prefix + '/full', !s.overflow, 'horizontal overflow ' + s.scrollWidth + '/' + s.width);
      check(prefix + '/full', healthNetwork().length === 0, 'health network ' + JSON.stringify(healthNetwork()));

      await answer('lump', 'no');
      await setInput('lumpSize', '');
      await waitFor("!!document.querySelector('[data-r6-size=\"NOT_PROVIDED\"]')", 'no-lump result');
      s = await evaluate(SNAP);
      await shot('nolump', s);
      check(prefix + '/nolump', s.state === 'FULL', 'state ' + s.state);
      check(prefix + '/nolump', s.lumpAttr === 'no' && s.sizeAttr === 'NOT_PROVIDED' && s.durationAttr === '12', 'no-lump attrs ' + [s.lumpAttr, s.sizeAttr, s.durationAttr].join('/'));
      check(prefix + '/nolump', s.stage === 'NOT_AVAILABLE' && s.fibrosis === 'NOT_AVAILABLE', 'stage/fibrosis not N/A');
      check(prefix + '/nolump', s.exportDisabled === false, 'export disabled');
      check(prefix + '/nolump', s.forbiddenHits.length === 0 && !s.undefinedText, 'forbidden/undefined');
      check(prefix + '/nolump', !s.overflow, 'horizontal overflow');
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl: BASE,
    commit: COMMIT,
    buildId: BUILD_ID,
    failures,
    consoleErrors,
    pageExceptions,
    healthNetwork: healthNetwork(),
    results,
  };
  fs.writeFileSync(path.join(OUT, 'browser-evidence.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(OUT, 'browser-capture.log'), JSON.stringify({ ok: failures.length === 0, phases: results.filter((r) => r.phase !== 'screenshot').length, screenshots: results.filter((r) => r.type === 'screenshot').length, failures, consoleErrors, pageExceptions }, null, 2) + '\n');
  socket.close();
  if (failures.length) {
    console.error(JSON.stringify({ failures, consoleErrors, pageExceptions }, null, 2));
    process.exitCode = 1;
  } else {
    console.log(JSON.stringify({ ok: true, screenshots: results.filter((r) => r.type === 'screenshot').length, failures: 0, consoleErrors, pageExceptions }, null, 2));
  }
}

main().catch((error) => { console.error(error); process.exit(1); });