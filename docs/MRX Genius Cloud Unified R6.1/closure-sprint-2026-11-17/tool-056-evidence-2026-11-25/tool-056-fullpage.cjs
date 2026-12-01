const { spawn } = require('node:child_process');
const { writeFileSync, mkdirSync } = require('node:fs');
const path = require('node:path');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = path.resolve('tmp/tool-056-evidence');
mkdirSync(OUT, { recursive: true });
const PORT = 9227;
const BASE = 'http://localhost:3056';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function launch() {
  return spawn(
    CHROME,
    [
      '--headless=new',
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${path.join(OUT, 'chrome-profile-full')}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      '--hide-scrollbars',
      'about:blank',
    ],
    { stdio: 'ignore', windowsHide: true },
  );
}

async function getWsUrl() {
  for (let i = 0; i < 80; i += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error('CDP endpoint did not start');
}

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (!msg.id) return;
      const pending = this.pending.get(msg.id);
      if (!pending) return;
      this.pending.delete(msg.id);
      if (msg.error) pending.reject(new Error(`${msg.error.code}: ${msg.error.message}`));
      else pending.resolve(msg.result);
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const result = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  }
}

async function waitFor(cdp, selector, timeout = 25000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await cdp.eval(`!!document.querySelector(${JSON.stringify(selector)})`)) return;
    await sleep(200);
  }
  throw new Error(`timeout waiting for ${selector}`);
}

const FILL = `(() => {
  const setValue = (field, value) => {
    const el = document.querySelector('[data-r6-field="' + field + '"]');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  setValue('lastDoseDate', '2026-01-01');
  setValue('statedIntervalDays', '28');
  setValue('statedDurationDays', '28');
  return true;
})()`;

async function fullShot(cdp, name) {
  const metrics = await cdp.send('Page.getLayoutMetrics');
  const width = Math.ceil(metrics.cssContentSize.width);
  const height = Math.ceil(metrics.cssContentSize.height);
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width, height, scale: 1 },
  });
  writeFileSync(path.join(OUT, name), Buffer.from(data, 'base64'));
  return { width, height };
}

async function runLocale(cdp, url, name) {
  await cdp.send('Page.navigate', { url });
  await waitFor(cdp, '[data-r6-state="EMPTY"]');
  await sleep(3000);
  const baseline = await cdp.eval(`(() => ({
    writes: window.__storageWrites,
    writeCount: window.__writeLog.length,
    keys: Object.keys(localStorage),
    sessionKeys: Object.keys(sessionStorage),
  }))()`);
  await cdp.eval(`(() => {
    const setValue = (field, value) => {
      const el = document.querySelector('[data-r6-field="' + field + '"]');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    setValue('lastDoseDate', '2026-01-01');
    setValue('statedIntervalDays', '28');
    return true;
  })()`);
  await waitFor(cdp, '[data-r6-state="PARTIAL"]');
  const partialWrites = await cdp.eval(`window.__storageWrites`);
  await cdp.eval(`document.querySelector('[data-r6-action="clear"]').click()`);
  await waitFor(cdp, '[data-r6-state="EMPTY"]');
  await cdp.eval(FILL);
  await waitFor(cdp, '[data-r6-state="FULL"]');
  await sleep(800);
  const after = await cdp.eval(`window.__storageWrites`);
  const keysAfter = await cdp.eval(`Object.keys(localStorage)`);
  const writeLog = await cdp.eval(`window.__writeLog`);
  const newWrites = writeLog.slice(baseline.writeCount);
  const partialWritesLog = writeLog.slice(baseline.writeCount).filter((_, i) => i < 20);
  const dims = await fullShot(cdp, name);
  const result = await cdp.eval(`(() => ({
    state: document.querySelector('[data-r6-state]')?.getAttribute('data-r6-state'),
    summaryText: document.querySelector('[data-r6-summary="full"]')?.textContent ?? '',
    boxCount: document.querySelectorAll('[data-r6-box]').length,
    dir: document.documentElement.dir,
    scrollWidth: document.documentElement.scrollWidth,
  }))()`);
  return { ...result, baseline, after, partialWrites, keysAfter, newWrites, writeLog, writesDelta: after - baseline.writes, partialDelta: partialWrites - baseline.writes, ...dims };
}

(async () => {
  const chrome = launch();
  const report = {};
  try {
    const ws = new WebSocket(await getWsUrl());
    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
    });
    const cdp = new CDP(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `window.__storageWrites = 0;
        window.__writeLog = [];
        const original = Storage.prototype.setItem;
        Storage.prototype.setItem = function (key, value) {
          window.__storageWrites += 1;
          window.__writeLog.push({ key: String(key), stack: (new Error()).stack });
          return original.apply(this, arguments);
        };`,
    });

    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390, height: 844, deviceScaleFactor: 1, mobile: true,
    });
    report.en = await runLocale(
      cdp,
      `${BASE}/smarttools/cycle-management/tool-056-mini-pct-calculator`,
      'en-full-page-390.png',
    );

    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390, height: 844, deviceScaleFactor: 1, mobile: true,
    });
    report.ar = await runLocale(
      cdp,
      `${BASE}/ar/smarttools/cycle-management/tool-056-mini-pct-calculator`,
      'ar-full-page-390.png',
    );

    writeFileSync(path.join(OUT, 'browser-full-report.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  } finally {
    chrome.kill();
  }
})().catch((error) => {
  console.error(error.stack || String(error));
  process.exit(1);
});
