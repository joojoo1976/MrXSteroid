const fs = require('node:fs');
const path = require('node:path');
const OUT = process.env.OUT_DIR;
const base = 'http://localhost:3102';
const enUrl = base + '/smarttools/medical-monitoring/tool-061-hair-loss-tracker';
const arUrl = base + '/ar/smarttools/medical-monitoring/tool-061-hair-loss-tracker';
const legacyUrl = base + '/smarttools/tool-061-hair-loss-tracker';

async function probe(url) {
  const res = await fetch(url, { redirect: 'manual' });
  const html = await res.text();
  return { status: res.status, location: res.headers.get('location'), html, bytes: Buffer.byteLength(html) };
}

(async () => {
  const [en, ar, legacy] = await Promise.all([probe(enUrl), probe(arUrl), probe(legacyUrl)]);
  fs.writeFileSync(path.join(OUT, 'route-en.html'), en.html);
  fs.writeFileSync(path.join(OUT, 'route-ar.html'), ar.html);
  const result = {
    en_status: en.status,
    ar_status: ar.status,
    legacy_status: legacy.status,
    legacy_location: legacy.location,
    en_bytes: en.bytes,
    ar_bytes: ar.bytes,
    en_has_title: en.html.includes('Hair Loss Tracker'),
    en_has_new_scope: en.html.includes('Descriptive tracking of self-reported weekly shed counts'),
    en_has_stale_dht: en.html.includes('DHT-linked'),
    en_blank_copy: en.html.includes('No values are prefilled'),
    en_main_count: (en.html.match(/<main\b/g) || []).length,
    en_boxes: (en.html.match(/data-r6-box=/g) || []).length,
    en_fields: (en.html.match(/data-r6-field=/g) || []).length,
    ar_has_title: ar.html.includes('متتبع تساقط الشعر'),
    ar_has_rtl: ar.html.includes('dir="rtl"'),
    ar_has_stale_dht: ar.html.includes('DHT-linked'),
    ar_main_count: (ar.html.match(/<main\b/g) || []).length,
    ar_boxes: (ar.html.match(/data-r6-box=/g) || []).length,
  };
  fs.writeFileSync(path.join(OUT, 'route-probe.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
})().catch((error) => { console.error(error); process.exit(1); });
