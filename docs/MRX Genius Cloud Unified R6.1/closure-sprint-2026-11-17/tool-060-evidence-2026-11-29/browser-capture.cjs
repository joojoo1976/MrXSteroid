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
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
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

  async function navigate(url) {
    await send('Network.clearBrowserCookies');
    await send('Storage.clearDataForOrigin', { origin: 'http://localhost:3102', storageTypes: 'all' });
    await send('Page.navigate', { url });
    await waitFor("document.readyState === 'complete'", 'document complete');
    await waitFor("!!document.querySelector('[data-r6-field=\"testosterone_ng_dl\"]')", 'tool inputs');
    await sleep(350);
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

  async function fill() {
    await evaluate(`(() => {
      const set = (name, value) => {
        const el = document.querySelector('[data-r6-field="' + name + '"]');
        if (!el) throw new Error('missing ' + name);
        const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      };
      set('testosterone_ng_dl', '800');
      set('dht_ng_dl', '80');
      set('assay_comparability', 'same_lab_same_assay');
      return true;
    })()`);
    await waitFor("document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state') === 'FULL'", 'FULL state');
    await sleep(250);
  }

  const results = [];
  const localeRoutes = [
    { id: 'en', url: BASE + '/smarttools/pharmacokinetics/tool-060-5-alpha-conversion-calculator', title: '5-Alpha Conversion Calculator', fullTitle: 'Arithmetic result available', ratio: '10.00%', conversion: 'In-vivo 5-alpha conversion', nav: '/smarttools/' },
    { id: 'ar', url: BASE + '/ar/smarttools/pharmacokinetics/tool-060-5-alpha-conversion-calculator', title: 'حاسبة التحويل 5-ألفا', fullTitle: 'النتيجة الحسابية متاحة', ratio: '10.00%', conversion: 'التحويل داخل الجسم 5-ألفا', nav: '/ar/smarttools/' },
  ];

  for (const locale of localeRoutes) {
    await viewport(1280, 900, false);
    await navigate(locale.url);
    const empty = await evaluate(`(() => ({
      dir: document.documentElement.dir || document.querySelector('main')?.getAttribute('dir'),
      title: document.querySelector('h1')?.textContent,
      state: document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state'),
      blanks: [...document.querySelectorAll('[data-r6-field]')].map((el) => el.value),
      boxes: document.querySelectorAll('[data-r6-box]').length,
      cores: [...document.querySelectorAll('[data-core]')].map((el) => el.getAttribute('data-box') || el.getAttribute('data-r6-box') + ':' + el.getAttribute('data-core')),
      text: document.body.innerText,
    }))()`);
    results.push({ locale: locale.id, phase: 'empty-1280', ...empty, titleOk: empty.title === locale.title, stateOk: empty.state === 'EMPTY', boxesOk: empty.boxes === 12, blanksOk: empty.blanks.every((v) => v === '') });
    results.push(await screenshot('tool-060-' + locale.id + '-1280-empty.png', 1280));

    await fill();
    const full = await evaluate(`(() => ({
      state: document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state'),
      title: document.querySelector('[data-r6-state] h2')?.textContent,
      ratio: document.querySelector('[data-r6-primary="ratio"]')?.textContent,
      conversion: document.querySelector('[data-r6-conversion="NOT_AVAILABLE"]')?.parentElement?.innerText,
      clinical: document.querySelector('[data-r6-clinical="NOT_AVAILABLE"]')?.parentElement?.innerText,
      text: document.body.innerText,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      boxes: document.querySelectorAll('[data-r6-box]').length,
    }))()`);
    results.push({
      locale: locale.id, phase: 'full-1280', state: full.state, title: full.title, ratio: full.ratio,
      stateOk: full.state === 'FULL', titleOk: full.title === locale.fullTitle,
      ratioOk: (full.ratio || '').includes(locale.ratio), conversionOk: (full.conversion || '').includes(locale.conversion),
      clinicalOk: (full.clinical || '').includes(locale.id === 'ar' ? 'غير متاح' : 'Not available'),
      noFabricatedEstimate: !/Estimated DHT|Suppression vs baseline|normal-range|elevated-dht/i.test(full.text),
      noDose: !/\b\d+\s*mg\b/i.test(full.text), boxesOk: full.boxes === 12, overflow: full.overflow,
    });
    results.push(await screenshot('tool-060-' + locale.id + '-1280-full.png', 1280));

    await viewport(393, 851, true);
    await navigate(locale.url);
    const mobile = await evaluate(`(() => ({
      state: document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state'),
      width: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      boxes: document.querySelectorAll('[data-r6-box]').length,
      dir: document.querySelector('main')?.getAttribute('dir'),
    }))()`);
    results.push({ locale: locale.id, phase: 'empty-393', ...mobile, stateOk: mobile.state === 'EMPTY', boxesOk: mobile.boxes === 12 });
    results.push(await screenshot('tool-060-' + locale.id + '-393-empty.png', 393));
  }

  fs.writeFileSync(path.join(OUT, 'browser-evidence.json'), JSON.stringify(results, null, 2));
  const summary = results.map((entry) => entry.phase ? ({ locale: entry.locale, ...entry }) : ({ locale: entry.locale, phase: 'screenshot', file: entry.file, width: entry.width, height: entry.height }));
  console.log(JSON.stringify(summary, null, 2));
  socket.close();
}

main().catch((error) => { console.error(error); process.exit(1); });