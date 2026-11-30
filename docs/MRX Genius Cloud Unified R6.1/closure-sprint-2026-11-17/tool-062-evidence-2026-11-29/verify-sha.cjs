const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const base = __dirname;
const lines = fs.readFileSync(path.join(base, 'SHA256SUMS'), 'utf8').trim().split(/\r?\n/);
const bad = [];
for (const line of lines) {
  const match = line.trim().match(/^([0-9A-Fa-f]{64})\s+\*?(.+)$/);
  if (!match) { bad.push({ file: line, reason: 'malformed' }); continue; }
  const file = path.join(base, match[2].trim());
  if (!fs.existsSync(file)) { bad.push({ file: match[2], reason: 'missing' }); continue; }
  const actual = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
  if (actual !== match[1].toUpperCase()) bad.push({ file: match[2], expected: match[1], actual });
}
const result = { entries: lines.length, bad: bad.length, badFiles: bad };
fs.writeFileSync(path.join(base, 'SHA256SUMS.verify.log'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
if (bad.length) process.exit(2);
