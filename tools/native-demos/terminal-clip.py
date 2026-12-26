#!/usr/bin/env python3
"""Filmuleț de terminal pentru hub (demo/<Slug>/video.mp4 + poster.jpg + preview.webp + marks.json), din comenzi RULATE REAL.

Rulare: python3 -I tools/native-demos/terminal-clip.py SCENES.json OUT_DIR
SCENES.json: {"title": "...", "cwd": "/dir/de/lucru", "path": "/dir/cu/binare", "scenes": [["cmd1", "cmd2"], ["cmd3"], ...], "min": [s, ...] (opțional: durata minimă a fiecărei scene, cât se citește subtitrarea)}
Mărimea literei se alege cât mai mare (19–26 px) în care fiecare scenă încape pe ecran; caracterele braille se desenează cu FreeMono (DejaVu Sans Mono nu le are).
Fiecare scenă = comenzile tastate (ritmul e montat: ~35 ms pe caracter, pauză după ieșire); textul de pe ecran e ieșirea REALĂ
(stdout+stderr, bash, în cwd). Calea absolută a cwd e înlocuită cu /home/demo. marks.json: granițele scenelor, pentru subtitrări.
Format identic cu demo-web/make.mjs: 1280×720, H.264 (fără sunet), 10 cadre/s, poster 640×360, preview.webp (5 cadre, 400×225)."""
import json, os, re, subprocess, sys, tempfile, pathlib
from PIL import Image, ImageDraw, ImageFont

spec = json.load(open(sys.argv[1], encoding='utf8')); out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
W, H, FPS = 1280, 720, 10
PAD_X, PAD_Y, TITLE_H = 28, 56, 36
def metrics(size):
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', size)
    cw, lh = f.getbbox('M')[2], round(size * 1.42)
    return f, ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', size), cw, lh, (W - 2 * PAD_X) // cw, (H - PAD_Y - 24) // lh
BG, FG, ACC, MUT, ERR = (13, 11, 26), (230, 227, 245), (94, 234, 212), (168, 164, 200), (255, 123, 123)
ANSI = re.compile(r'\x1b\[[0-9;?]*[A-Za-z]')
cwd = spec['cwd']; env = dict(os.environ, PATH=spec.get('path', '') + ':' + os.environ['PATH'], LANG='C.UTF-8', COLUMNS=str(metrics(19)[4]), TERM='dumb')

def run(cmd):
    r = subprocess.run(['bash', '-c', cmd], cwd=cwd, env=env, capture_output=True, text=True, errors='replace', timeout=120)
    txt = ANSI.sub('', (r.stdout + r.stderr)).replace(cwd, '/home/demo').rstrip('\n')
    return txt, r.returncode

results = [[(c, *run(c)) for c in scene] for scene in spec['scenes']]
def fits(size):
    cols, rows = metrics(size)[4:]
    return all(sum(1 + sum(max(1, -(-len(l.expandtabs(8)) // cols)) for l in txt.split('\n') if txt) for _, txt, _ in scene) <= rows - 2 for scene in results)
SIZE = next((z for z in (26, 24, 22, 21, 20) if fits(z)), 19)
FONT, FONT_B, CW, LH, COLS, ROWS = metrics(SIZE)
BRAILLE = ImageFont.truetype('/usr/share/fonts/truetype/freefont/FreeMono.ttf', SIZE)

lines = []   # (text, kind) kind: cmd | out | err
def wrap(s):
    o = []
    for l in s.split('\n'):
        l = l.expandtabs(8)
        while len(l) > COLS: o.append(l[:COLS]); l = l[COLS:]
        o.append(l)
    return o

frames = []; tmp = pathlib.Path(tempfile.mkdtemp(prefix='term-')); t = 0.0; marks = [0.0]
def draw(cursor_cmd=None):
    im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, TITLE_H], fill=(24, 21, 44)); d.text((92, 8), spec['title'], font=FONT_B, fill=MUT)
    for i, (x, y, r) in enumerate([(26, 18, 6), (46, 18, 6), (66, 18, 6)]):
        d.ellipse([x - r, y - r, x + r, y + r], fill=[(255, 95, 86), (255, 189, 46), (39, 201, 63)][i])
    vis = lines[-(ROWS - 1):] if cursor_cmd is None else lines[-(ROWS - 2):]
    y = PAD_Y
    for txt, kind in vis:
        if kind == 'cmd': d.text((PAD_X, y), '$ ', font=FONT_B, fill=ACC); d.text((PAD_X + 2 * CW, y), txt, font=FONT_B, fill=FG)
        else:
            col = ERR if kind == 'err' else FG
            if any('\u2800' <= c <= '\u28ff' for c in txt):
                for i, c in enumerate(txt): d.text((PAD_X + i * CW, y), c, font=BRAILLE if '\u2800' <= c <= '\u28ff' else FONT, fill=col)
            else: d.text((PAD_X, y), txt, font=FONT, fill=col)
        y += LH
    if cursor_cmd is not None:
        d.text((PAD_X, y), '$ ', font=FONT_B, fill=ACC); d.text((PAD_X + 2 * CW, y), cursor_cmd, font=FONT_B, fill=FG)
        d.rectangle([PAD_X + (2 + len(cursor_cmd)) * CW, y + 2, PAD_X + (3 + len(cursor_cmd)) * CW, y + LH - 4], fill=ACC)
    return im
def emit(im, dur):
    global t
    f = tmp / f'f{len(frames):05d}.jpg'; im.save(f, quality=80); frames.append((f, dur)); t += dur

emit(draw(''), 1.2)
for n, scene in enumerate(results):
    for k, (cmd, txt, code) in enumerate(scene):
        typed = ''
        for ch in cmd:
            typed += ch; emit(draw(typed), 0.035 if ch != ' ' else 0.09)
        emit(draw(typed), 0.45)
        lines.append((cmd, 'cmd'))
        if txt:
            for l in wrap(txt): lines.append((l, 'err' if code not in (0, None) and not l.strip().startswith(('usage',)) and code == 2 else 'out'))
        need = spec.get('min', [])
        emit(draw(''), 0.9 if k < len(scene) - 1 else max(2.8, (need[n] if n < len(need) else 0) - (t - marks[-1])))
    marks.append(round(t, 3))
emit(draw(''), 1.5); marks[-1] = round(t, 3)

lst = tmp / 'list.txt'
lst.write_text(''.join(f"file '{f}'\nduration {d:.3f}\n" for f, d in frames) + f"file '{frames[-1][0]}'\n")
mp4 = out / 'video.mp4'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', str(lst), '-vf', f'scale={W}:{H}', '-fps_mode', 'cfr', '-r', str(FPS), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(mp4)], check=True)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(mp4)], capture_output=True, text=True).stdout.strip())
k = dur / t; marks = [round(m * k, 3) for m in marks]; marks[-1] = round(dur, 3)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(dur * 0.45), '-i', str(mp4), '-frames:v', '1', '-vf', 'scale=640:360', '-q:v', '4', str(out / 'poster.jpg')], check=True)
pv = []
for i in range(5):
    f = tmp / f'p{i}.png'; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', str(dur * (0.1 + i * 0.17)), '-i', str(mp4), '-frames:v', '1', '-vf', 'scale=400:225', str(f)], check=True); pv.append(Image.open(f).convert('RGB'))
pv[0].save(out / 'preview.webp', save_all=True, append_images=pv[1:], duration=700, loop=0, quality=70, method=6)
json.dump({'dur': dur, 'marks': marks, 'size': mp4.stat().st_size, 'frames': len(frames)}, open(out / 'marks.json', 'w'))
print(spec['title'], 'ok', f'{dur:.1f}s', len(frames), 'cadre', marks)
