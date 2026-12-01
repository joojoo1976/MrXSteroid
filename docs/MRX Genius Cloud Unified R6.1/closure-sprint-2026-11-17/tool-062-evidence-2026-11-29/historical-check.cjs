const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.join(process.cwd(), 'docs', 'MRX Genius Cloud Unified R6.1', 'closure-sprint-2026-11-17');
const targets = [
  ['056', 'tool-056-evidence-2026-11-25', 'SHA256SUMS.txt'],
  ['057', 'tool-057-evidence-2026-11-27', 'SHA256SUMS'],
  ['058', 'tool-058-evidence-2026-11-28', 'SHA256SUMS'],
  ['059', 'tool-059-evidence-2026-11-28', 'SHA256SUMS'],
  ['060', 'tool-060-evidence-2026-11-29', 'SHA256SUMS'],
  ['061', 'tool-061-evidence-2026-11-29', 'SHA256SUMS'],
];
const out = [];
for (const [id, folder, manifestName] of targets) {
  const base = path.join(root, folder);
  const manifest = fs.readFileSync(path.join(base, manifestName), 'utf8');
  const entries = manifest.split(/\r?\n/).filter(Boolean).map((line) => {
    const match = line.trim().match(/^([0-9A-Fa-f]{64})\s+\*?(.+)$/);
    return match ? { hash: match[1].toUpperCase(), file: match[2].trim() } : null;
  }).filter(Boolean);
  const bad = [];
  let evidenceEntries = 0;
  for (const entry of entries) {
    const local = path.join(base, entry.file);
    const isEvidence = fs.existsSync(local) || entry.file.startsWith(folder + '/') || entry.file.includes('/' + folder + '/');
    if (isEvidence) evidenceEntries++;
    const file = fs.existsSync(local) ? local : path.join(process.cwd(), entry.file);
    if (!fs.existsSync(file)) { bad.push({ file: entry.file, isEvidence, reason: 'missing' }); continue; }
    const actual = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
    if (actual !== entry.hash) bad.push({ file: entry.file, isEvidence, expected: entry.hash, actual });
  }
  out.push({ tool: id, manifestEntries: entries.length, evidenceEntries, bad: bad.length, badEvidence: bad.filter((x) => x.isEvidence).length, badFiles: bad });
}
fs.writeFileSync(path.join(process.env.OUT_DIR, 'historical-056-061-check.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out.map((x) => ({ tool: x.tool, entries: x.manifestEntries, evidenceEntries: x.evidenceEntries, bad: x.bad, badEvidence: x.badEvidence })), null, 2));
if (out.some((x) => x.badEvidence)) process.exit(2);
