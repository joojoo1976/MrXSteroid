const { spawn } = require('node:child_process');
const { writeFileSync, mkdirSync } = require('node:fs');
const path = require('node:path');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = path.resolve('tmp/tool-056-evidence');
mkdirSync(OUT, { recursive: true });
const PORT = 9226;
const BASE = 'http://localhost:3056';
const URL_PATH = '/smarttools/cycle-management/tool-056-mini-pct-calculator';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function launch() {
  return spawn(CHROME, [
    '--headless=new', `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${path.join(OUT, 'chrome-profile')}`,
    '--no-first-run', '--no-default-browser-check', '--disable-gpu',
    '--hide-scrollbars', 'about:blank',
  ], { stdio: 'ignore', windowsHide: true });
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
    this.ws = ws; this.id = 0; this.pending = new Map(); this.events = [];
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id) {
        const pending = this.pending.get(msg.id);
        if (!pending) return;
        this.pending.delete(msg.id);
        if (msg.error) pending.reject(new Error(`${msg.error.code}: ${msg.error.message}`));
        else pending.resolve(msg.result);
      } else this.events.push(msg);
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
    const result = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text + ' ' + (result.exceptionDetails.exception?.description ?? ''));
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
const waitState = (cdp, state) => waitFor(cdp, `[data-r6-state="${state}"]`);

async function shot(cdp, name) {
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  writeFileSync(path.join(OUT, name), Buffer.from(data, 'base64'));
}

function fillScript(values) {
  return `(() => {
    const setValue = (selector, value) => {
      const el = document.querySelector(selector);
      if (!el) throw new Error('missing ' + selector);
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const values = ${JSON.stringify(values)};
    Object.entries(values).forEach(([field, value]) => setValue('[data-r6-field="' + field + '"]', value));
    return true;
  })()`;
}

const FULL = { lastDoseDate: '2026-01-01', statedIntervalDays: '28', statedDurationDays: '28' };
const PARTIAL = { lastDoseDate: '2026-01-01', statedIntervalDays: '28' };
const INVALID = { lastDoseDate: '2026-01-01', statedIntervalDays: '3.5', statedDurationDays: '28' };

async function readState(cdp) {
  return cdp.eval(`(() => {
    const state = document.querySelector('[data-r6-state]');
    const fields = Array.from(document.querySelectorAll('[data-r6-field]'));
    const summary = document.querySelector('[data-r6-summary="full"]');
    return {
      state: state ? state.getAttribute('data-r6-state') : null,
      fields: fields.length,
      values: fields.map((f) => f.value),
      hasSummary: !!summary,
      summary: summary ? summary.textContent : '',
      invalid: fields.filter((f) => f.getAttribute('aria-invalid') === 'true').length,
      alerts: Array.from(document.querySelectorAll('[role="alert"]')).map((n) => n.textContent),
      dir: document.documentElement.getAttribute('dir') || document.body.getAttribute('dir') || document.querySelector('[dir]')?.getAttribute('dir'),
      scrollWidth: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
      boxes: document.querySelectorAll('[data-r6-box]').length,
      storageWrites: window.__storageWrites,
    };
  })()`);
}

async function clear(cdp) {
  await cdp.eval(`document.querySelector('[data-r6-action="clear"]').click()`);
  await waitState(cdp, 'EMPTY');
}

(async () => {
  const chrome = launch();
  const report = { base: BASE, url: URL_PATH, states: {}, consoleErrors: [], pageErrors: [], logErrors: [], checks: {} };
  try {
    const ws = new WebSocket(await getWsUrl());
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    const cdp = new CDP(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `window.__storageWrites = 0;
        const original = Storage.prototype.setItem;
        Storage.prototype.setItem = function (...args) { window.__storageWrites += 1; return original.apply(this, args); };`,
    });
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await cdp.send('Page.navigate', { url: BASE + URL_PATH });
    await waitState(cdp, 'EMPTY');
    await sleep(600);
    report.states.empty = await readState(cdp);
    await shot(cdp, 'en-empty-390.png');

    await cdp.eval(fillScript(PARTIAL));
    await waitState(cdp, 'PARTIAL');
    await sleep(300);
    report.states.partial = await readState(cdp);
    report.states.partial.status = await cdp.eval(`document.querySelector('[role="status"]')?.textContent`);
    await shot(cdp, 'en-partial-390.png');

    await clear(cdp);
    await cdp.eval(fillScript(INVALID));
    await waitState(cdp, 'INVALID');
    await sleep(300);
    report.states.invalid = await readState(cdp);
    report.states.invalid.describedBy = await cdp.eval(`document.querySelector('[data-r6-field="statedIntervalDays"]')?.getAttribute('aria-describedby')`);
    await shot(cdp, 'en-invalid-390.png');

    await clear(cdp);
    await cdp.eval(fillScript(FULL));
    await waitState(cdp, 'FULL');
    await sleep(500);
    report.states.full = await readState(cdp);
    await shot(cdp, 'en-full-390.png');

    await cdp.eval(`Array.from(document.querySelectorAll('button')).find((b) => b.textContent.trim() === 'Compact').click()`);
    await waitFor(cdp, '[data-r6-box="12"]');
    report.checks.compact = await cdp.eval(`Array.from(document.querySelectorAll('[data-r6-box]')).map((n) => n.getAttribute('data-r6-box'))`);
    await shot(cdp, 'en-compact-390.png');
    await cdp.eval(`Array.from(document.querySelectorAll('button')).find((b) => b.textContent.trim() === 'Full').click()`);
    await waitFor(cdp, '[data-r6-box="12"]');
    report.checks.twelveBoxes = await cdp.eval(`document.querySelectorAll('[data-r6-box]').length === 12`);

    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await sleep(400);
    report.states.desktop = await readState(cdp);
    await shot(cdp, 'en-full-desktop.png');

    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await cdp.send('Page.navigate', { url: BASE + '/ar' + URL_PATH });
    await waitState(cdp, 'EMPTY');
    await sleep(1200);
    await cdp.eval(fillScript(FULL));
    await sleep(700);
    await waitState(cdp, 'FULL');
    await sleep(600);
    report.states.arabic = await readState(cdp);
    report.states.arabic.lang = await cdp.eval(`document.documentElement.lang`);
    report.states.arabic.title = await cdp.eval(`document.querySelector('h1')?.textContent`);
    report.states.arabic.hasArabicInput = await cdp.eval(`Array.from(document.querySelectorAll('[data-r6-field]')).some((f) => /[؀-ۿ]/.test(f.closest('label')?.textContent || ''))`);
    report.states.arabic.clinical = await cdp.eval(`document.body.textContent.includes('التقييم السريري: غير متاح')`);
    report.states.arabic.noOldProtocol = await cdp.eval(`!/(window-open|washout_days|Suggested PCT duration)/.test(document.body.textContent)`);
    await shot(cdp, 'ar-full-390.png');
    await cdp.eval(`Array.from(document.querySelectorAll('button')).find((b) => b.textContent.trim() === 'مختصر').click()`);
    await waitFor(cdp, '[data-r6-box="12"]');
    report.checks.arabicCompact = await cdp.eval(`Array.from(document.querySelectorAll('[data-r6-box]')).map((n) => n.getAttribute('data-r6-box'))`);
    await shot(cdp, 'ar-compact-390.png');

    for (const e of cdp.events) {
      if (e.method === 'Runtime.exceptionThrown') report.pageErrors.push(e.params.exceptionDetails?.text || 'exception');
      if (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') report.consoleErrors.push(e.params.args?.map((a) => a.value ?? a.description).join(' '));
      if (e.method === 'Log.entryAdded' && e.params.entry.level === 'error') report.logErrors.push(e.params.entry.text);
    }
    writeFileSync(path.join(OUT, 'browser-report.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ states: Object.fromEntries(Object.entries(report.states).map(([k, v]) => [k, { state: v.state, hasSummary: v.hasSummary, scrollWidth: v.scrollWidth, viewport: v.viewport, boxes: v.boxes, storageWrites: v.storageWrites }])), checks: report.checks, consoleErrors: report.consoleErrors.length, pageErrors: report.pageErrors.length, logErrors: report.logErrors.length }, null, 2));
  } finally {
    chrome.kill();
  }
})().catch((error) => { console.error(error); process.exit(1); });
