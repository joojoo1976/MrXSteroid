const fs = require('node:fs');
const path = require('node:path');
const OUT = process.env.OUT_DIR;
if (!OUT) throw new Error('OUT_DIR is required');
const base = process.env.BASE_URL || 'http://localhost:3102';
const enUrl = base + '/smarttools/hormonal-health/tool-066-estrogen-sensitivity-manager';
const arUrl = base + '/ar/smarttools/hormonal-health/tool-066-estrogen-sensitivity-manager';
const legacyUrl = base + '/smarttools/tool-066-estrogen-sensitivity-manager';

async function probe(url, redirect = 'manual') {
  const res = await fetch(url, { redirect });
  const html = await res.text();
  return { status: res.status, location: res.headers.get('location'), html, bytes: Buffer.byteLength(html) };
}

(async () => {
  const [en, ar, legacy, followed] = await Promise.all([
    probe(enUrl), probe(arUrl), probe(legacyUrl), probe(legacyUrl, 'follow'),
  ]);
  fs.writeFileSync(path.join(OUT, 'route-en.html'), en.html);
  fs.writeFileSync(path.join(OUT, 'route-ar.html'), ar.html);
  const result = {
    en_status: en.status,
    ar_status: ar.status,
    legacy_status: legacy.status,
    legacy_location: legacy.location,
    followed_status: followed.status,
    followed_final_has_title: followed.html.includes('Estrogen Sensitivity Manager'),
    en_bytes: en.bytes,
    ar_bytes: ar.bytes,
    en_has_title: en.html.includes('Estrogen Sensitivity Manager'),
    en_has_safe_description: en.html.includes('Descriptive estrogen-symptom log'),
    en_has_stale_pattern: /high-sensitivity|low-sensitivity|normal-sensitivity|total_symptom_score/i.test(en.html),
    en_has_stale_band: /significant-estrogenic-burden|mild-estrogenic-burden/i.test(en.html),
    en_has_stale_range: /20–75|20-75|pg\/mL reference/i.test(en.html),
    en_blank_copy: en.html.includes('Complete the four symptom items'),
    en_main_count: (en.html.match(/<main\b/g) || []).length,
    en_boxes: (en.html.match(/data-r6-box=/g) || []).length,
    en_fields: (en.html.match(/data-r6-field=/g) || []).length,
    en_has_ai_panel: /AI results explainer|مساعد تفسير النتائج/.test(en.html),
    ar_has_title: ar.html.includes('مدير حساسية الإستروجين'),
    ar_has_safe_description: ar.html.includes('سجل وصفي لأعراض الإستروجين'),
    ar_has_stale_pattern: /high-sensitivity|low-sensitivity|normal-sensitivity|total_symptom_score/i.test(ar.html),
    ar_has_rtl: ar.html.includes('dir="rtl"'),
    ar_main_count: (ar.html.match(/<main\b/g) || []).length,
    ar_boxes: (ar.html.match(/data-r6-box=/g) || []).length,
    ar_fields: (ar.html.match(/data-r6-field=/g) || []).length,
    ar_has_ai_panel: /AI results explainer|مساعد تفسير النتائج/.test(ar.html),
  };
  fs.writeFileSync(path.join(OUT, 'route-probe.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
})().catch((error) => { console.error(error); process.exit(1); });
