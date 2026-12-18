// Regresie: .fff-dlg .fff-sec trebuie să impună display:block, ca un `section{display:none}` din aplicație să nu golească dialogurile (ex. #calitate în DESCÂNTAR). Rulare: node test/dlg-sec-css.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const css = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'kit.css'), 'utf8');
const m = css.match(/\.fff-dlg \.fff-sec\{([^}]*)\}/);
const ok = !!m && /display:\s*block/.test(m[1]);
console.log(ok ? '  ok   .fff-sec are display:block' : '  FAIL .fff-sec fără display:block');
process.exit(ok ? 0 : 1);
