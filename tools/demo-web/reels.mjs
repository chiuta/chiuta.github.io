#!/usr/bin/env node
/* tools/demo-web/reels.mjs — compilațiile pe secțiuni (demo/reels/<secțiune>.{mp4,jpg,<lg>.vtt}) din filmulețele demo/<slug>/video.mp4.
 *   node tools/demo-web/reels.mjs [--only rust,mobil] [--subs-only]
 * Deterministic și re-rulabil: la secțiunile cu `base`, primele base cadre ale compilației existente se copiază fără re-encodare, iar replicile de dinainte rămân neatinse.
 * --subs-only rescrie doar .vtt din demo/<slug>/<lg>.vtt (timpii segmentelor rămân). Cere ffmpeg; rulează un singur proces odată. */
import fs from 'node:fs'; import path from 'node:path'; import {execFileSync} from 'node:child_process'; import {fileURLToPath} from 'node:url';
const DEMO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../demo'); const OUT = path.join(DEMO, 'reels');
const a = process.argv.slice(2); const subsOnly = a.includes('--subs-only'); const oi = a.indexOf('--only'); const only = oi >= 0 ? a[oi + 1].split(',') : null;

// style: 'card' = 2 s cu numele aplicației, apoi replicile ei; 'line' = o singură replică „Titlu — text” (ca în compilația existentă)
// apps: [slug, indexul replicii alese (de la 0), durata segmentului în secunde, de la ce secundă din film (doar 'line')]
const R = {
  rust: {base: 959, fps: 24, style: 'card', crf: 30, apps: [['PELICULA', 1], ['MARTOR', 1], ['EXIF-CURAT', 1]]},
  sunet: {base: 2096, fps: 30, style: 'line', apps: [['CADENTA', 0]]},
  utilitare: {base: 1798, fps: 30, style: 'line', apps: [['STENOGRAMA', 0]]},
  stiinta: {base: 2993, fps: 30, style: 'line', apps: [['LAURI', 0, 7], ['ODISEEA', 0, 7, 3], ['GENEZA', 0, 7]]},
  jocuri: {base: 2996, fps: 30, style: 'line', apps: [['COMANDOR', 0, 7, 6], ['VERTIJ', 0, 7, 14]]},
  'rust-jocuri': {fps: 30, style: 'card', apps: [['ARBITRU', 1], ['PolyArcade', 0], ['TURNIR', 0]]},
  mobil: {fps: 30, style: 'card', apps: [['STRAJA', 1], ['LUSTRUM', 1], ['CUPLAJ', 1, 14]]},
  'rust-stiinta': {fps: 30, style: 'card', apps: [['ANTENA', 1], ['ASTROLABIU', 1], ['ECOGRAMA', 1], ['NEAMURI', 1], ['TACTIL', 1], ['ecou-spectral-rs', 1]]},
};
const man = JSON.parse(fs.readFileSync(path.join(DEMO, 'manifest.json'), 'utf8'));
const ff = (args) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...args]);
const probe = (args) => execFileSync('ffprobe', ['-v', 'error', ...args, '-of', 'csv=p=0'], {encoding: 'utf8'}).trim();
const sec = (s) => s.split(':').reduce((t, x) => t * 60 + +x, 0);
const ts = (t) => new Date(Math.round(t * 1000)).toISOString().slice(11, 23);
const blocks = (f) => fs.readFileSync(f, 'utf8').trim().split(/\n\n+/).slice(1).map((b) => { const l = b.split('\n'); const k = l.findIndex((x) => x.includes('-->')); const [s, e] = l[k].split('-->').map((x) => sec(x.trim())); return {s, e, text: l.slice(k + 1).join('\n'), raw: b}; });

// planul unui segment (din en.vtt, deci același pentru toate limbile): de unde pornește filmarea și ce replici apar când
function plan(style, [slug, idx, dur = 10, start = 0]) {
  const en = blocks(path.join(DEMO, slug, 'en.vtt'));
  if (style === 'line') return {slug, dur, from: start, cues: [{i: idx, s: 0.1, e: dur - 0.1}]};
  const vd = +probe(['-show_entries', 'format=duration', path.join(DEMO, slug, 'video.mp4')]);
  const c = en[idx]; const from = +Math.max(0, Math.min(c.s - 2.3, vd - dur)).toFixed(3);
  const cues = [{i: -1, s: 0.1, e: 2.2}, {i: idx, s: 2.3, e: Math.min(dur - 0.1, 2.3 + c.e - c.s)}];
  for (let i = idx + 1; i < en.length; i++) { const s = Math.max(en[i].s - from, cues.at(-1).e + 0.1), e = Math.min(en[i].e - from, dur - 0.1); if (e - s >= 3) cues.push({i, s, e}); }
  return {slug, dur, from, cues};
}
function subs(name, cfg, segs) {
  const base = cfg.base ? cfg.base / cfg.fps : 0;
  const vtt = {};
  for (const lg of man.langs) {
    const f = path.join(OUT, `${name}.${lg}.vtt`);
    const out = base ? blocks(f).filter((b) => b.s < base - 0.05).map((b) => b.raw) : [];
    let t = base;
    for (const g of segs) {
      const src = blocks(path.join(DEMO, g.slug, lg + '.vtt')); const title = man.items.find((x) => x.slug === g.slug).title;
      for (const c of g.cues) {
        const text = c.i < 0 ? title : (cfg.style === 'line' ? title + ' — ' : '') + src[c.i].text;
        out.push(`${out.length + 1}\n${ts(t + c.s)} --> ${ts(t + c.e)}\n${text}`);
      }
      t += g.dur;
    }
    fs.writeFileSync(f, 'WEBVTT\n\n' + out.join('\n\n') + '\n\n'); vtt[lg] = `reels/${name}.${lg}.vtt`;
  }
  return vtt;
}
function video(name, cfg, segs) {
  const tmp = fs.mkdtempSync('/tmp/reel-'); const parts = []; const mp4 = path.join(OUT, name + '.mp4');
  if (cfg.base) {
    if (+probe(['-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', mp4]) < cfg.base) throw new Error(name + ': compilația de bază e prea scurtă');
    parts.push(path.join(tmp, 'base.mp4')); ff(['-i', mp4, '-map', '0:v', '-c', 'copy', '-frames:v', String(cfg.base), parts[0]]);
  }
  segs.forEach((g, i) => {
    const p = path.join(tmp, `s${i}.mp4`); parts.push(p);
    ff(['-ss', String(g.from), '-i', path.join(DEMO, g.slug, 'video.mp4'), '-vf', `scale=1280:720,fps=${cfg.fps},tpad=stop_mode=clone:stop_duration=${g.dur}`, '-frames:v', String(g.dur * cfg.fps),
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(cfg.crf || 28), '-pix_fmt', 'yuv420p', '-an', p]);
  });
  const list = path.join(tmp, 'list.txt'); fs.writeFileSync(list, parts.map((p) => `file '${p}'\n`).join(''));
  const res = path.join(tmp, 'reel.mp4'); ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', res]);
  fs.copyFileSync(res, mp4); fs.rmSync(tmp, {recursive: true, force: true});
  if (!cfg.base) ff(['-ss', '6', '-i', mp4, '-frames:v', '1', '-vf', 'scale=640:360', '-q:v', '4', path.join(OUT, name + '.jpg')]);
}
for (const [name, cfg] of Object.entries(R)) {
  if (only && !only.includes(name)) continue;
  const segs = cfg.apps.map((x) => plan(cfg.style, x));
  if (!subsOnly) video(name, cfg, segs);
  const vtt = subs(name, cfg, segs);
  if (!subsOnly) {
    const mp4 = path.join(OUT, name + '.mp4');
    const r = man.reels[name] = {...man.reels[name], video: `reels/${name}.mp4`, poster: `reels/${name}.jpg`, duration: Math.round(+probe(['-show_entries', 'format=duration', mp4])), size: fs.statSync(mp4).size, vtt};
    console.log(name, r.duration + 's', r.size);
  } else console.log(name, 'vtt');
}
if (!subsOnly) fs.writeFileSync(path.join(DEMO, 'manifest.json'), JSON.stringify(man, null, 1) + '\n');
