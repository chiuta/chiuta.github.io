#!/usr/bin/env python3
"""Importă în demo/<Slug>/ filmulețele care există deja în depozitele aplicațiilor (sau au fost înregistrate separat) și le dă forma
din demo-web/make.mjs: video.mp4 (1280×720, fără sunet), poster.jpg, preview.webp, <lg>.vtt + transcript.json în cele 8 limbi de bază
(cele 19 suplimentare le adaugă apoi tools/demo-web/subs-extra.mjs din data/demo-i18n/), loc/<lg>/ unde există clip localizat, intrare în demo/manifest.json.

Rulare: python3 -I tools/demo-import/import.py --root /dir/cu/clonele [--only STRAJA,LUSTRUM]
Surse (decembrie 2026):
  STRAJA            docs/media/clip-{audit,apps,monitor,temp,guide}-<lg>.mp4 — 5 clipuri din interfața REALĂ (www/, Playwright), în 8 limbi
  LUSTRUM           media/{scan,dupes,swiper,schedule}.mp4 — capturi REALE de pe emulatorul Android (CI), tăiate la lungimea demo-ului
  CUPLAJ            docs/media/clip-{party,cues,air,poll}.mp4 — ILUSTRAȚII ale ecranelor (tools/scenes.html), nu capturi de pe telefon; spus în subtitrare
  Claritas          înregistrare cu tools/demo-ext (extensia reală în Chromium, panoul ei lângă o pagină-exemplu); marks.json
  PELICULA          site/film/<lg>.mp4 — filmul paginii de prezentare, în cele 27 de limbi ale site-ului (site/film.py); replici din textele site-ului
  colibri-companion assets/videos/tutorial-1.mp4 + assets/subs/tutorial-1.<lg>.vtt — tutorialul 1 al aplicației, cu subtitrările lui (27 de limbi)
  schelete Rust     tools/native-demos/terminal-clip.py (comenzi rulate real), marks.json
Replicile proprii: data/demo-import/strings.<lg>.json (en, ro de autor/asistent; restul traduceri automate). Prima replică = prima propoziție
din fișa cardului (CONTENT din index.html), ultima = replica generică „Free and open source — chiuta.ro” (demo/ACORDAJ/transcript.json)."""
import json, os, re, shutil, subprocess, sys, pathlib, html as H
from PIL import Image

HUB = pathlib.Path(__file__).resolve().parents[2]
a = sys.argv[1:]
ROOT = pathlib.Path(a[a.index('--root') + 1]) if '--root' in a else HUB.parent
ONLY = set(a[a.index('--only') + 1].split(',')) if '--only' in a else None
LANGS = ['en', 'ro', 'fr', 'it', 'es', 'pt', 'de', 'hu']
ALL = json.load(open(HUB / 'data/limbi.json', encoding='utf8'))['order']   # toate limbile hubului (30); limbile fără material propriu le completează subs-extra.mjs din en.vtt
BG = '#141229'
html = (HUB / 'index.html').read_text(encoding='utf8')
CONTENT = json.loads(re.search(r'const CONTENT=(\{.*?\});\n', html, re.S).group(1))
GENERIC = json.load(open(HUB / 'demo/ACORDAJ/transcript.json', encoding='utf8'))
STR = {l: json.load(open(HUB / f'data/demo-import/strings.{l}.json', encoding='utf8')) for l in LANGS}
man = json.load(open(HUB / 'demo/manifest.json', encoding='utf8'))

def first(s): m = re.match(r'^.*?[.!?](?=\s|$)', s); return m.group(0) if m else s
def ts(t): h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60; return f'{h:02d}:{m:02d}:{s:06.3f}'
def vtt(lines, marks, lang=''):
    o = 'WEBVTT\n\n'
    if lang == 'yi': lines = [('\u200f' + t if re.match(r'[A-Za-z]', t) else t) for t in lines]   # altfel playerul așază fraza de la stânga
    for i, t in enumerate(lines): o += f'{i + 1}\n{ts(marks[i] + 0.3)} --> {ts(marks[i + 1] - 0.2)}\n{t}\n\n'
    return o
def probe(p): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)], capture_output=True, text=True).stdout.strip())
def run(cmd): subprocess.run(cmd, check=True)
def poster_preview(mp4, out, dur):
    run(['python3', '-I', str(HUB / 'tools/demo-web/preview.py'), str(mp4), str(out / 'poster.jpg'), str(min(6, dur / 3)), str(out / 'preview.webp')] + [str(dur * (0.1 + i * 0.17)) for i in range(5)])
def concat(clips, out_mp4):
    """clips: [(path, trim_seconds|None[, skip_seconds])] → un singur mp4 1280×720 (clipuri de telefon centrate pe fundal închis); întoarce granițele."""
    args = ['ffmpeg', '-y', '-v', 'error']; filt = ''; marks = [0.0]; t = 0.0
    for i, (p, trim, *skip) in enumerate(clips):
        skip = skip[0] if skip else 0; d = probe(p) - skip; d = min(d, trim) if trim else d
        if skip: args += ['-ss', str(skip)]
        if trim: args += ['-t', str(trim)]
        args += ['-i', str(p)]
        filt += f'[{i}:v]scale=-2:720:flags=lanczos,pad=1280:720:(ow-iw)/2:0:color={BG},fps=25,setsar=1,format=yuv420p[v{i}];'
        t += d; marks.append(round(t, 3))
    filt += ''.join(f'[v{i}]' for i in range(len(clips))) + f'concat=n={len(clips)}:v=1:a=0[v]'
    run(args + ['-filter_complex', filt, '-map', '[v]', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(out_mp4)])
    dur = probe(out_mp4); k = dur / t; marks = [round(m * k, 3) for m in marks]; marks[-1] = round(dur, 3)
    return marks

def refilter(mp4, vf, pre=()):
    """reaplică un filtru video pe loc (aceleași setări ca la concat)"""
    tmp = mp4.with_suffix('.tmp.mp4')
    run(['ffmpeg', '-y', '-v', 'error', *pre, '-i', str(mp4), '-vf', vf, '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(tmp)]); tmp.replace(mp4)

def card_attrs(slug):
    ti = html.index(f'data-c="apps|{slug}|title"'); cs = html.rindex('<div class="app-card', 0, ti); head = html[cs:html.index('>', cs)]
    at = lambda k: (re.search(r'data-' + k + r'="([^"]*)"', head) or [None, ''])[1]
    seg = html[cs:html.index('</div>', html.index('card-links', cs))]
    live = re.search(r'class="card-link live-link"[^>]*href="([^"]+)"', seg)
    return at('cat'), at('off'), at('status') or 'stable', (live.group(1) if live else f'https://chiuta.github.io/{slug}/')

def write_item(slug, dur, size, vt, videos, transcript, out):
    (out / 'transcript.json').write_text(json.dumps(transcript, ensure_ascii=False), encoding='utf8')
    sec, off, status, url = card_attrs(slug)
    it = {'slug': slug, 'title': slug, 'section': sec, 'tags': {l: CONTENT[l]['apps'][slug]['tags'] for l in LANGS}, 'line': {l: CONTENT[l]['apps'][slug]['line'] for l in LANGS},
          'url': url, 'readme': f'https://github.com/chiuta/{slug}#readme', 'off': off, 'status': status,
          'video': f'{slug}/video.mp4', 'poster': f'{slug}/poster.jpg', 'duration': round(dur, 1), 'size': size, 'vtt': vt, 'transcript': f'{slug}/transcript.json', 'videos': videos}
    old = next((i for i, x in enumerate(man['items']) if x['slug'] == slug), -1)
    if old >= 0: man['items'][old] = it
    else: man['items'].append(it)
    print(slug, 'ok', f'{dur:.1f}s', len(videos), 'clipuri localizate', len(vt), 'limbi de subtitrare')

def standard_cues(slug, l, custom, closing=True):
    """prima propoziție a fișei + replicile proprii (+ replica generică de final)"""
    return [first(CONTENT[l]['apps'][slug]['line'])] + custom + ([GENERIC[l][5]] if closing else [])

def write_subs(slug, out, marks_by_lang, cues_by_lang, loc_langs=()):
    vt, tr = {}, {}
    for l in LANGS:
        lines = cues_by_lang(l); mk = marks_by_lang(l)
        assert len(lines) == len(mk) - 1, (slug, l, len(lines), len(mk))
        (out / f'{l}.vtt').write_text(vtt(lines, marks_by_lang('en')), encoding='utf8'); vt[l] = f'{slug}/{l}.vtt'; tr[l] = lines
        if l in loc_langs and l != 'en': (out / 'loc' / l).mkdir(parents=True, exist_ok=True); (out / 'loc' / l / f'{l}.vtt').write_text(vtt(lines, mk), encoding='utf8')
    return vt, tr

def split_last(marks, tail=3.5):
    """ultima scenă se împarte: replica de încheiere ocupă ultimele `tail` secunde"""
    m = list(marks); m.insert(len(m) - 1, round(m[-1] - tail, 3)); return m

# ------------------------------------------------------------------ STRAJA: 5 clipuri reale × 8 limbi
def do_straja():
    slug = 'STRAJA'; out = HUB / 'demo' / slug; out.mkdir(exist_ok=True); src = ROOT / 'STRAJA/docs/media'
    order = ['audit', 'apps', 'monitor', 'temp', 'guide']; feat_idx = [0, 2, 1, 3, 4]
    marks = {}; videos = {}
    for l in LANGS:
        dst = out if l == 'en' else out / 'loc' / l; dst.mkdir(parents=True, exist_ok=True)
        mk = concat([(src / f'clip-{c}-{l}.mp4', None, {'audit': 0, 'guide': 1.5}.get(c, 3.5)) for c in order], dst / 'video.mp4')
        mk.insert(1, 4.0)                     # prima replică (fișa) pe primele 4 s ale clipului 1
        marks[l] = split_last(mk)
        if l != 'en': videos[l] = {'video': f'{slug}/loc/{l}/video.mp4', 'vtt': f'{slug}/loc/{l}/{l}.vtt', 'duration': round(mk[-1], 1), 'size': (dst / 'video.mp4').stat().st_size}
    feats = lambda l: [STR[l]['extra']['STRAJA'][i] for i in feat_idx]
    vt, tr = write_subs(slug, out, lambda l: marks[l], lambda l: standard_cues(slug, l, feats(l)), loc_langs=LANGS)
    dur = marks['en'][-1]; poster_preview(out / 'video.mp4', out, dur)
    for l in LANGS[1:]: poster_preview(out / 'loc' / l / 'video.mp4', out / 'loc' / l, marks[l][-1]); (out / 'loc' / l / 'poster.jpg').unlink()
    write_item(slug, dur, (out / 'video.mp4').stat().st_size, vt, videos, tr, out)

# ------------------------------------------------------------------ LUSTRUM: capturi reale de pe emulator (en), tăiate
def do_lustrum():
    slug = 'LUSTRUM'; out = HUB / 'demo' / slug; out.mkdir(exist_ok=True); src = ROOT / 'LUSTRUM/media'
    mk = concat([(src / 'scan.mp4', 22), (src / 'dupes.mp4', 26), (src / 'swiper.mp4', 16), (src / 'schedule.mp4', 12)], out / 'video.mp4')
    mk.insert(1, 4.0); mk = split_last(mk)
    refilter(out / 'video.mp4', 'tpad=stop_mode=clone:stop_duration=3.5', ['-ss', '3.5'])   # aceeași durată, imaginea cu 3,5 s mai devreme
    vt, tr = write_subs(slug, out, lambda l: mk, lambda l: standard_cues(slug, l, STR[l]['cues'][slug]))
    poster_preview(out / 'video.mp4', out, mk[-1]); write_item(slug, mk[-1], (out / 'video.mp4').stat().st_size, vt, {}, tr, out)

# ------------------------------------------------------------------ CUPLAJ: ilustrații (en)
def do_cuplaj():
    slug = 'CUPLAJ'; out = HUB / 'demo' / slug; out.mkdir(exist_ok=True); src = ROOT / 'CUPLAJ/docs/media'
    mk = concat([(src / f'clip-{c}.mp4', None) for c in ['party', 'cues', 'air', 'poll']], out / 'video.mp4')
    refilter(out / 'video.mp4', 'delogo=x=440:y=668:w=400:h=48')
    mk.insert(1, 4.0); mk = split_last(mk)
    vt, tr = write_subs(slug, out, lambda l: mk, lambda l: standard_cues(slug, l, STR[l]['cues'][slug]))
    poster_preview(out / 'video.mp4', out, mk[-1]); write_item(slug, mk[-1], (out / 'video.mp4').stat().st_size, vt, {}, tr, out)

# ------------------------------------------------------------------ Claritas: înregistrare demo-ext (video.mp4 + marks.json deja în REC)
def do_claritas(rec):
    slug = 'Claritas'; out = HUB / 'demo' / slug; out.mkdir(exist_ok=True); rec = pathlib.Path(rec)
    for f in ['video.mp4', 'poster.jpg', 'preview.webp']: shutil.copy(rec / f, out / f)
    m = json.load(open(rec / 'marks.json')); mk = m['marks']   # 7 granițe → 6 replici: fișa + 5 proprii
    vt, tr = write_subs(slug, out, lambda l: mk, lambda l: [first(CONTENT[l]['apps'][slug]['line'])] + STR[l]['cues'][slug])
    write_item(slug, m['dur'], (out / 'video.mp4').stat().st_size, vt, {}, tr, out)

# ------------------------------------------------------------------ schelete Rust: terminal-clip.py (video.mp4 + marks.json în REC/<slug>)
def do_terminal(slug, rec):
    out = HUB / 'demo' / slug; out.mkdir(exist_ok=True); rec = pathlib.Path(rec)
    for f in ['video.mp4', 'poster.jpg', 'preview.webp']: shutil.copy(rec / f, out / f)
    m = json.load(open(rec / 'marks.json')); mk = split_last(m['marks'])   # 4 scene + încheiere = 5 replici
    vt, tr = write_subs(slug, out, lambda l: mk, lambda l: standard_cues(slug, l, STR[l]['cues'][slug]))
    write_item(slug, m['dur'], (out / 'video.mp4').stat().st_size, vt, {}, tr, out)

# ------------------------------------------------------------------ PELICULA: filmul site-ului în 27 de limbi, replici din textele site-ului
def lead(mp4):
    """cât ține pagina web de la începutul filmului (bara de navigare din colțul de sus dispare la apariția titlului)"""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-t', '4', '-i', str(mp4), '-vf', 'fps=20,crop=1280:70:0:0,scale=160:9,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    frames = [raw[i:i + 1440] for i in range(0, len(raw), 1440)]
    for i, f in enumerate(frames):
        if sum(abs(x - y) for x, y in zip(f, frames[0])) / 1440 > 6: return i / 20 + 0.3   # plus estomparea spre cartonul de titlu
    return 0.0

def do_pelicula():
    slug = 'PELICULA'; out = HUB / 'demo' / slug; out.mkdir(exist_ok=True); site = ROOT / 'PELICULA/site'
    # cronologia din site/film.py (mp4 = înregistrarea de la 0,7 s): titlu 3,6 s; 4 pași × 3,6 s; captură 1: 4,2 s; captură 2: 4,2 s; final 3,8 s
    hub_apps = {l: json.load(open(HUB / f'data/hub-i18n/apps/{l}.json', encoding='utf8'))['apps'] for l in ALL if l not in LANGS}
    vt, tr, videos = {}, {}, {}
    for l in [x for x in ALL if (site / x / 'index.html').exists()]:   # site-ul PELICULA are 27 de limbi
        s = (site / l / 'index.html').read_text(encoding='utf8')
        d = json.loads(H.unescape(re.search(r'<script[^>]*id="d"[^>]*>(.*?)</script>', s, re.S).group(1)))[l]
        line = CONTENT[l]['apps'][slug]['line'] if l in LANGS else hub_apps[l][slug]['line']
        lines = [first(line), d['stage2'], d['stage3'], d['stage4'], d['shot_record'], d['shot_settings'], d['hero_sub']]   # fișa acoperă titlul + pasul 1 (textul lui e pe ecran)
        dst = out if l == 'en' else out / 'loc' / l; dst.mkdir(parents=True, exist_ok=True)
        shutil.copy(site / 'film' / f'{l}.mp4', dst / 'video.mp4'); refilter(dst / 'video.mp4', 'null', ['-ss', f'{lead(site / "film" / f"{l}.mp4"):.2f}']); dur = probe(dst / 'video.mp4')
        mk = [0, 7.2, 10.8, 14.4, 18.0, 22.2, 26.4, round(dur, 3)]
        (out / f'{l}.vtt').write_text(vtt(lines, mk, l), encoding='utf8'); vt[l] = f'{slug}/{l}.vtt'; tr[l] = lines
        if l != 'en':
            (dst / f'{l}.vtt').write_text(vtt(lines, mk, l), encoding='utf8')
            videos[l] = {'video': f'{slug}/loc/{l}/video.mp4', 'vtt': f'{slug}/loc/{l}/{l}.vtt', 'duration': round(dur, 1), 'size': (dst / 'video.mp4').stat().st_size}
            poster_preview(dst / 'video.mp4', dst, dur); (dst / 'poster.jpg').unlink()
    dur = probe(out / 'video.mp4'); poster_preview(out / 'video.mp4', out, dur)
    write_item(slug, dur, (out / 'video.mp4').stat().st_size, vt, videos, tr, out)

# ------------------------------------------------------------------ colibri-companion: tutorialul 1 cu subtitrările lui (27 de limbi)
def do_colibri():
    slug = 'colibri-companion'; out = HUB / 'demo' / slug; out.mkdir(exist_ok=True); src = ROOT / 'colibri-companion/assets'
    run(['ffmpeg', '-y', '-v', 'error', '-t', '20', '-i', str(src / 'videos/tutorial-1.mp4'), '-vf', f"scale=-2:720:flags=lanczos,pad=1280:720:(ow-iw)/2:0:color={BG},setsar=1,delogo=x=700:y=403:w=28:h=28:enable='lt(t,4)'", '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(out / 'video.mp4')])
    dur = probe(out / 'video.mp4'); vt, tr = {}, {}
    CUE1 = json.load(open(HUB / 'data/demo-import/colibri-cue1.json', encoding='utf8'))
    for l in ALL:
        f = src / 'subs' / f"tutorial-1.{'rom' if l == 'rmy' else l}.vtt"
        if not f.exists(): continue   # tutorialul are 27 de limbi
        txt = f.read_text(encoding='utf8').replace('--> 00:00:26.800', '--> 00:00:19.800')
        if l in CUE1: b = txt.split('\n\n'); h = b[1].split('\n', 2); b[1] = '\n'.join([h[0], h[1], CUE1[l]]); txt = '\n\n'.join(b)
        (out / f'{l}.vtt').write_text(txt, encoding='utf8'); vt[l] = f'{slug}/{l}.vtt'
        tr[l] = [b.split('\n', 2)[2].replace('\n', ' ') for b in txt.strip().split('\n\n') if '-->' in b]
    assert len({len(v) for v in tr.values()}) == 1, 'subtitrări cu număr diferit de replici'
    poster_preview(out / 'video.mp4', out, dur); write_item(slug, dur, (out / 'video.mp4').stat().st_size, vt, {}, tr, out)

TASKS = {'STRAJA': do_straja, 'LUSTRUM': do_lustrum, 'CUPLAJ': do_cuplaj, 'PELICULA': do_pelicula, 'colibri-companion': do_colibri,
         'Claritas': lambda: do_claritas(os.environ.get('CLARITAS_REC', '/tmp/claritas/out'))}
for s in ['ANTENA', 'ARBITRU', 'ASTROLABIU', 'ECOGRAMA', 'MARTOR', 'NEAMURI', 'TACTIL', 'EXIF-CURAT', 'ecou-spectral-rs']:
    TASKS[s] = (lambda s=s: do_terminal(s, os.environ.get('TERM_REC', '/tmp/term/out') + '/' + s))
for k, fn in TASKS.items():
    if ONLY and k not in ONLY: continue
    fn()
fresh = json.load(open(HUB / 'demo/manifest.json', encoding='utf8'))   # recitit: make.mjs poate scrie în paralel; se înlocuiesc doar intrările de aici
done_slugs = [k for k in TASKS if not ONLY or k in ONLY]
for it in man['items']:
    if it['slug'] in done_slugs:
        i = next((j for j, x in enumerate(fresh['items']) if x['slug'] == it['slug']), -1)
        if i >= 0: fresh['items'][i] = it
        else: fresh['items'].append(it)
fresh['sections'] = man['sections']; fresh['intros'] = man['intros']
(HUB / 'demo/manifest.json').write_text(json.dumps(fresh, ensure_ascii=False), encoding='utf8')
print('manifest:', len(man['items']), 'intrări')
