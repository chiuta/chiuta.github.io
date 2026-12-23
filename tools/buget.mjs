#!/usr/bin/env node
// Buget de greutate pentru hub: oprește creșterea paginii. Scade pragurile pe măsură ce pagina slăbește.
import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
const html = fs.readFileSync(new URL('../index.html', import.meta.url));
const rows = [['index.html (octeți)', html.length, 2_800_000], ['index.html gzip', gzipSync(html).length, 1_000_000]];
let bad = 0;
for (const [name, got, max] of rows) { const ok = got <= max; bad += !ok; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${got} / ${max}`); }
process.exit(bad ? 1 : 0);
