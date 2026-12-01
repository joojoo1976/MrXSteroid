const fs = require('node:fs');
const path = require('node:path');
const OUT = process.env.OUT_DIR;
if (!OUT) throw new Error('OUT_DIR required');
const BASE = process.env.BASE_URL || 'http://127.0.0.1:3103';
const routes = [
  { id: 'en', href: '/smarttools/hormonal-health/tool-067-estrogen-balance-calculator', expectedTitle: 'Estrogen Balance Calculator', expectedLang: 'en' },
  { id: 'ar', href: '/ar/smarttools/hormonal-health/tool-067-estrogen-balance-calculator', expectedTitle: 'حاسبة التوازن الإستروجيني', expectedLang: 'ar' },
];
function pick(html, re) { const m = html.match(re); return m ? m[1] : null; }
function strip(value) { return (value || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }
(async () => {
  const results = [];
  for (const route of routes) {
    const response = await fetch(BASE + route.href, { redirect: 'manual' });
    const html = await response.text();
    const h1 = strip(pick(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i));
    const lang = pick(html, /<html[^>]*lang="([^"]+)"/i);
    const dir = pick(html, /<html[^>]*dir="([^"]+)"/i);
    const canonical = pick(html, /<link[^>]*rel="canonical"[^>]*href="([^"]+)"/i);
    const boxes = (html.match(/data-r6-box=/g) || []).length;
    const cores = (html.match(/data-core=/g) || []).length;
    const item = {
      ...route, status: response.status, bytes: Buffer.byteLength(html), h1, lang, dir, canonical, boxes, cores,
      titleMatches: h1 === route.expectedTitle,
      langMatches: lang === route.expectedLang,
      dirMatches: route.id === 'ar' ? dir === 'rtl' : dir === 'ltr',
      hasNoRating: !/>\s*(Rating|التقييم)\s*</i.test(html),
      hasNoAiPanel: !/AI results explainer|مساعد تفسير النتائج/.test(html),
      htmlFile: 'route-' + route.id + '.html',
    };
    fs.writeFileSync(path.join(OUT, item.htmlFile), html);
    results.push(item);
  }
  const legacy = await fetch(BASE + '/smarttools/tool-067-estrogen-balance-calculator', { redirect: 'manual' });
  const legacyLocation = legacy.headers.get('location');
  const report = {
    generatedAt: new Date().toISOString(), baseUrl: BASE,
    buildId: process.env.BUILD_ID || null,
    commit: process.env.COMMIT || null,
    routes: results,
    legacy: { status: legacy.status, location: legacyLocation, redirectsToCanonical: !!legacyLocation && legacyLocation.includes('/smarttools/hormonal-health/tool-067-estrogen-balance-calculator') },
    failures: [],
  };
  for (const r of results) {
    if (r.status !== 200) report.failures.push(r.id + ': status ' + r.status);
    if (!r.titleMatches) report.failures.push(r.id + ': title ' + r.h1);
    if (!r.langMatches) report.failures.push(r.id + ': lang ' + r.lang);
    if (!r.dirMatches) report.failures.push(r.id + ': dir ' + r.dir);
    if (r.boxes !== 12) report.failures.push(r.id + ': boxes ' + r.boxes);
    if (r.cores !== 5) report.failures.push(r.id + ': cores ' + r.cores);
  }
  if (legacy.status !== 308 && legacy.status !== 301 && legacy.status !== 307) report.failures.push('legacy: status ' + legacy.status);
  if (!report.legacy.redirectsToCanonical) report.failures.push('legacy: bad location ' + legacyLocation);
  fs.writeFileSync(path.join(OUT, 'route-probe.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  if (report.failures.length) process.exitCode = 1;
})();
