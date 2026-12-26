#!/usr/bin/env node
// Înregistrează o extensie de browser REALĂ (Chromium cu extensia încărcată, sub Xvfb) rulând un scenariu pe o pagină locală.
// Capturi JPEG în buclă (~10 cadre/s) asamblate cu ffmpeg; la fel ca tools/demo-web/make.mjs. Nu există montaj: clipul e ce a făcut extensia.
// Rulare: xvfb-run -a node tools/demo-ext/record.mjs <scenariu> <dir-extensie> <dir-ieșire>
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const req = createRequire(process.env.FFF_NODE_TOOLS || '/opt/node-tools/package.json'); const { chromium } = req('playwright');
const [scen, ext, outDir] = process.argv.slice(2);
const S = (await import('./scenarios/' + scen + '.mjs')).default;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(outDir, { recursive: true });
const tmp = fs.mkdtempSync('/tmp/ext-' + scen + '-'); const prof = fs.mkdtempSync('/tmp/extprof-');
const ctx = await chromium.launchPersistentContext(prof, { executablePath: process.env.CHROMIUM_PATH || undefined, headless: false, viewport: { width: 1280, height: 720 }, args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`, '--no-sandbox'] });
const page = ctx.pages()[0] || await ctx.newPage();
const root = path.dirname(new URL(import.meta.url).pathname); if (S.setup) await S.setup(page, { sleep, root }); // pregătire în afara filmării
const frames = []; let rec = true; const t0 = Date.now(); const T = () => (Date.now() - t0) / 1000;
const loop = (async () => { let i = 0; while (rec) { const f = path.join(tmp, 'f' + String(i++).padStart(5, '0') + '.jpg'); const t = T(); try { await page.screenshot({ path: f, type: 'jpeg', quality: 70 }); frames.push({ f, t }); } catch {} await sleep(40); } })();
await sleep(500);
const marks = [];
await S.run(page, { sleep, mark: () => marks.push(T()), root });
await sleep(1500); marks.push(T());
const total = T(); rec = false; await loop; await ctx.close();
const list = frames.map((x, i) => `file '${x.f}'\nduration ${((i + 1 < frames.length ? frames[i + 1].t : total) - x.t).toFixed(3)}`).join('\n') + `\nfile '${frames[frames.length - 1].f}'\n`;
fs.writeFileSync(path.join(tmp, 'list.txt'), list);
const mp4 = path.join(outDir, 'video.mp4');
const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-vf', 'scale=1280:720', '-fps_mode', 'cfr', '-r', '15', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', mp4], { encoding: 'utf8' });
if (r.status !== 0) throw new Error('ffmpeg: ' + r.stderr);
const dur = +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4], { encoding: 'utf8' }).stdout.trim();
const k = dur / total; const mk = [0, ...marks.map((x) => x * k)]; mk[mk.length - 1] = dur;
spawnSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(dur * 0.4), '-i', mp4, '-frames:v', '1', '-vf', 'scale=640:360', '-q:v', '4', path.join(outDir, 'poster.jpg')]);
const fr = []; for (let i = 0; i < 5; i++) { const f = path.join(tmp, `p${i}.png`); spawnSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(dur * (0.1 + i * 0.17)), '-i', mp4, '-frames:v', '1', '-vf', 'scale=400:225', f]); fr.push(f); }
spawnSync('python3', ['-I', '-c', 'import sys;from PIL import Image;fs=[Image.open(f).convert("RGB") for f in sys.argv[2:]];fs[0].save(sys.argv[1],save_all=True,append_images=fs[1:],duration=700,loop=0,quality=70)', path.join(outDir, 'preview.webp'), ...fr]);
fs.writeFileSync(path.join(outDir, 'marks.json'), JSON.stringify({ dur, marks: mk, size: fs.statSync(mp4).size, frames: frames.length }));
if (!process.env.KEEP) fs.rmSync(tmp, { recursive: true, force: true }); fs.rmSync(prof, { recursive: true, force: true });
console.log(scen, 'ok', 'total', total.toFixed(1), 'dur', dur.toFixed(1) + 's', frames.length, 'cadre', mk.map((x) => x.toFixed(1)).join(' '));
