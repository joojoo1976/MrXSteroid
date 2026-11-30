const fs = require('node:fs');
const path = require('node:path');
const OUT = process.env.OUT_DIR;
const base = 'http://localhost:3102';
const enUrl = base + '/smarttools/medical-monitoring/tool-062-prostate-health-manager';
const arUrl = base + '/ar/smarttools/medical-monitoring/tool-062-prostate-health-manager';
const legacyUrl = base + '/smarttools/tool-062-prostate-health-manager';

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
    followed_final_has_title: followed.html.includes('Prostate Health Manager'),
    en_bytes: en.bytes,
    ar_bytes: ar.bytes,
    en_has_title: en.html.includes('Prostate Health Manager'),
    en_has_safe_description: en.html.includes('Descriptive PSA value difference'),
    en_has_stale_screening: /PSA trend and prostate screening guide/i.test(en.html),
    en_has_ceiling_disclaimer: /No age-specific ceiling/i.test(en.html),
    en_has_stale_band: /PSA band|Notably elevated/i.test(en.html),
    en_blank_copy: en.html.includes('No values are prefilled'),
    en_main_count: (en.html.match(/<main\b/g) || []).length,
    en_boxes: (en.html.match(/data-r6-box=/g) || []).length,
    en_fields: (en.html.match(/data-r6-field=/g) || []).length,
    en_has_ai_panel: /AI results explainer|مساعد تفسير النتائج/.test(en.html),
    ar_has_title: ar.html.includes('مدير صحة البروستاتا'),
    ar_has_safe_description: ar.html.includes('حساب وصفي لقيم PSA'),
    ar_has_stale_screening: /اتجاه PSA ودليل فحص البروستاتا/.test(ar.html),
    ar_has_rtl: ar.html.includes('dir="rtl"'),
    ar_main_count: (ar.html.match(/<main\b/g) || []).length,
    ar_boxes: (ar.html.match(/data-r6-box=/g) || []).length,
    ar_fields: (ar.html.match(/data-r6-field=/g) || []).length,
    ar_has_ai_panel: /AI results explainer|مساعد تفسير النتائج/.test(ar.html),
  };
  fs.writeFileSync(path.join(OUT, 'route-probe.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
})().catch((error) => { console.error(error); process.exit(1); });
