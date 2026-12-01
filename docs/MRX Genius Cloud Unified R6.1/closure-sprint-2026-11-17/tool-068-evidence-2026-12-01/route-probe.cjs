const fs = require('node:fs');
const path = require('node:path');
const BASE = 'http://127.0.0.1:3104';
const routes = [
  { id: 'en-hierarchical', url: '/smarttools/medical-monitoring/tool-068-gynecomastia-tracker', expect: 200 },
  { id: 'ar-hierarchical', url: '/ar/smarttools/medical-monitoring/tool-068-gynecomastia-tracker', expect: 200 },
  { id: 'en-legacy', url: '/smarttools/tool-068-gynecomastia-tracker', expect: 308 },
  { id: 'ar-legacy', url: '/ar/smarttools/tool-068-gynecomastia-tracker', expect: 308 },
];
async function main() {
  const results = [];
  for (const route of routes) {
    const response = await fetch(BASE + route.url, { redirect: 'manual' });
    const body = await response.text();
    const result = {
      id: route.id, url: route.url, status: response.status, expected: route.expect,
      location: response.headers.get('location'),
      bodyBytes: body.length,
      hasTitle: body.includes('Gynecomastia Tracker') || body.includes('متتبع التثدي'),
      hasArabic: body.includes('متتبع التثدي'),
      hasNoStageClaim: !body.includes('early-budding') && !body.includes('progressive-glandular'),
      ok: response.status === route.expect,
    };
    if (route.expect === 308) result.ok = result.ok && Boolean(result.location?.includes('/medical-monitoring/tool-068-gynecomastia-tracker'));
    if (route.expect === 200) result.ok = result.ok && result.hasTitle;
    results.push(result);
  }
  const report = { generatedAt: new Date().toISOString(), baseUrl: BASE, results, ok: results.every((result) => result.ok) };
  fs.writeFileSync(path.join(process.env.OUT_DIR, 'route-probe.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exitCode = 1;
}
main().catch((error) => { console.error(error); process.exit(1); });