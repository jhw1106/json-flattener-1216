import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const name = readdirSync('/input')[0];
const rows = JSON.parse(readFileSync('/input/' + name, 'utf8'));

const NEEDS_QUOTE = /[",\n\r]/;
function field(s) {
  return NEEDS_QUOTE.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

const colSeen = Object.create(null);
const flatRows = new Array(rows.length);

function walk(obj, prefix, pairs) {
  for (const k in obj) {
    const v = obj[k];
    const path = prefix === '' ? k : prefix + '.' + k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, path, pairs);
    } else {
      colSeen[path] = 1;
      let cell;
      if (v === null) cell = '';
      else if (typeof v === 'string') cell = field(v);
      else if (typeof v === 'object') cell = field(JSON.stringify(v));
      else cell = String(v);
      pairs.push(path, cell);
    }
  }
}

for (let i = 0; i < rows.length; i++) {
  const pairs = [];
  walk(rows[i], '', pairs);
  flatRows[i] = pairs;
}

const cols = Object.keys(colSeen).sort();
const colIndex = Object.create(null);
for (let i = 0; i < cols.length; i++) colIndex[cols[i]] = i;

const lines = new Array(rows.length + 1);
lines[0] = cols.map(field).join(',');
const ncols = cols.length;
for (let i = 0; i < rows.length; i++) {
  const cells = new Array(ncols).fill('');
  const pairs = flatRows[i];
  for (let j = 0; j < pairs.length; j += 2) cells[colIndex[pairs[j]]] = pairs[j + 1];
  lines[i + 1] = cells.join(',');
}
writeFileSync('/output/' + name.slice(0, -2) + 'out', lines.join('\n') + '\n');
