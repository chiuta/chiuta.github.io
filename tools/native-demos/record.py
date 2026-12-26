#!/usr/bin/env python3
"""Înregistrează sesiunile reale ale celor 5 programe native (TEZAUR, VERIGA, LegatorOCR, OSATURA, PORUMBEL) pe date demo mici.

Rulare: python3 -I tools/native-demos/record.py [--bin DIR] [slug ...]
Scrie tools/native-demos/captures/<slug>.json: pentru fiecare comandă, textul ieșirii REALE (stdout+stderr combinat),
codul de ieșire și versiunea programului. Singura prelucrare: calea absolută a directorului de lucru e înlocuită cu /home/demo.
Binarele se caută în --bin (implicit: ../<Nume>/target/release din clonele locale)."""
import json, os, shutil, subprocess, sys, tempfile, pathlib

HERE = pathlib.Path(__file__).resolve().parent
PAR = HERE.parents[2]  # părintele hub-ului (clonele programelor)
BINS = {'tezaur': ('TEZAUR', 'tezaur'), 'veriga': ('VERIGA', 'veriga'), 'legatorocr': ('LegatorOCR', 'legatorocr'), 'osatura': ('osatura', 'osatura'), 'cuantor': ('CUANTOR', 'cuantor'), 'cartacolibri': ('CartaColibri', 'cartacolibri'), 'germen': ('GERMEN', 'germen'), 'polytabletop': ('PolyTabletop', 'polytabletop'), 'porumbel': ('PORUMBEL', 'porumbel'), 'antena': ('ANTENA', 'antena'), 'arbitru': ('ARBITRU', 'arbitru'), 'astrolabiu': ('ASTROLABIU', 'astrolabiu'), 'ecograma': ('ECOGRAMA', 'ecograma'), 'martor': ('MARTOR', 'martor'), 'neamuri': ('NEAMURI', 'neamuri'), 'tactil': ('TACTIL', 'tactil'), 'exif-curat': ('EXIF-CURAT', 'exif-curat'), 'ecou-spectral-rs': ('ecou-spectral-rs', 'ecou-spectral-rs')}

# Fiecare scenă = comenzile afișate (rulate real, într-un shell bash) — textul narat e în narration.json
SCENES = {
 'tezaur': [
  ['ls lib', 'cat lib/okafor2021.md'],
  ['tezaur --bib lib/refs.bib ingest lib'],
  ['tezaur --bib lib/refs.bib sources'],
  ['tezaur search "exam anxiety quizzes" > cautare.txt; cut -c1-150 cautare.txt'],
  ['cat draft.md'],
  ['tezaur --bib lib/refs.bib audit draft.md'],
  ['tezaur --bib lib/refs.bib refs draft.md'],
 ],
 'veriga': [
  ['ls -R site'],
  ['veriga ./site --orphans ./site --lang ro -o raport.txt -o linkuri.csv; echo "cod de ieșire: $?"'],
  ['head -n 9 raport.txt'],
  ['cut -d, -f1,3,4 linkuri.csv'],
  ['veriga --version', 'veriga ./site --lang en --no-fail -q -o raport-en.txt; head -n 4 raport-en.txt'],
 ],
 'legatorocr': [
  ['ls -l page-*.png'],
  ['legatorocr page-*.png --format none --pdf book.pdf --ocr --lang en --txt book.txt --timings'],
  ['ls -l book.pdf book.txt', 'head -n 8 book.txt'],
  ['pdftotext book.pdf - | head -n 3'],
 ],
 'osatura': [
  ['osatura --version | head -n 1', 'osatura demo demo.json'],
  ['osatura check demo.json'],
  ['osatura render demo.json 12 frame12.png --bones', 'osatura render demo.json 12 frame12.svg'],
  ['osatura export demo.json demo.gif', 'ls -l frame12.png frame12.svg demo.gif'],
 ],
 'cuantor': [
  ['cat bell.qasm'],
  ['cuantor run bell.qasm --shots 1000 --seed 7'],
  ['cuantor state bell.qasm'],
  ['cuantor run bell.qasm --shots 1000 --seed 7 --depol2 0.05'],
  ['cuantor ghz 8 --shots 100 --seed 3', 'cuantor convert bell.qasm --to qasm3 | head -n 8'],
 ],
 'polytabletop': [
  ['polytabletop list > jocuri.txt; head -n 6 jocuri.txt | cutc 100', 'polytabletop langs'],
  ['printf "e2e4\\nq\\n" | polytabletop play chess --seed 1 --level easy > partida.txt; head -n 40 partida.txt | cutc 100'],
  ['printf "hint\\nq\\n" | polytabletop play chess --seed 1 --level easy > sugestie.txt; grep -n "Sugestie" sugestie.txt'],
  ['polytabletop arena chess --games 4 --ms 50:50 --level easy:normal --threads 2'],
 ],
 'cartacolibri': [
  ['ls lib'],
  ['cartacolibri add lib'],
  ['cartacolibri search "exam anxiety" | cutc 130'],
  ['cartacolibri group set Demo lib', 'cartacolibri summarize "main points" --group Demo --mock 2>&1 | grep -v "model call" | head -n 14 | cutc 120'],
 ],
 'germen': [
  ['germen info | head -n 9'],
  ['germen demo-corpus --size-mb 1 --out demo.txt | head -n 4 | cutc 110'],
  ['germen train --data demo.txt --preset nano --steps 300 --batch 8 --eval-every 150 --log-every 100 --save-every 0 --out model 2>&1 | cutc 110'],
  ['germen verify model'],
  ['germen generate --model model --seed 5 --max-new 160 --temperature 0.7'],
 ],
 'porumbel': [
  ['porumbel --version', 'porumbel --help | head -n 14'],
  ['cat demo.conf', "porumbel print-config --config demo.conf | grep -E '^(token|serve|port|session_gap|open|watch) '"],
  ['ls sync', 'porumbel --config demo.conf --once'],
  ['cat phone.sh'],
  ['./phone.sh & timeout 22 porumbel --config demo.conf'],
  ['ls -R inbox'],
  ['porumbel doctor --config demo.conf'],
 ],
}

# Cele 9 schelete pre-alfa: o scenă pentru fiecare replică din data/demo-import/cues.json
SCENES.update({
 'antena': [['antena --version', 'antena dipole 14.2', 'antena dipole 145'], ['antena gw "GW 1 21 0 0 -5.03 0 0 5.03 0.001"'], ['antena gw "GW 1 21 0 0 x 0 0 5.03 0.001"']],
 'arbitru': [['arbitru --version', 'arbitru perft 1', 'arbitru perft 2', 'arbitru perft 3'], ['arbitru perft 9'], ['arbitru outcomes']],
 'astrolabiu': [['astrolabiu --version', 'astrolabiu jd 2000 1 1.5'], ['astrolabiu jd 2026 12 26', 'astrolabiu jd 1977 9 5'], ['astrolabiu jd 1582 10 15', 'astrolabiu jd 1582 10 4']],
 'ecograma': [['ecograma --version', 'ecograma selftest 1024 37'], ['ecograma selftest 4096 123.0', 'ecograma selftest 256 10.5'], ['ecograma selftest 0 1']],
 'martor': [['martor --version', 'cat evidence.html'], ['martor sha256 evidence.html'], ['sha256sum evidence.html', 'martor sha256 missing.html']],
 'neamuri': [['neamuri --version', 'neamuri term ro male parent parent', 'neamuri term en male parent parent'], ['neamuri term ro female parent sibling child', 'neamuri term en female parent sibling child'], ['neamuri term ro male spouse parent', 'neamuri term ro male child child child']],
 'tactil': [['tactil --version', 'tactil brf "HELLO"'], ['tactil brf "THE QUICK BROWN FOX"', 'tactil brf "A1B2 ,X"'], ['tactil brf "abc" | od -c | head -n 2']],
 'exif-curat': [['exif-curat --version', 'ls -l photo.jpg', 'exif-curat scan photo.jpg'], ['exif-curat strip photo.jpg clean.jpg', 'ls -l clean.jpg'], ['exif-curat scan clean.jpg']],
 'ecou-spectral-rs': [['ls src', 'wc -l src/*.rs', 'cat src/main.rs'], ['ecou-spectral-rs'], ['cat data/plugins/example.json']],
})

# Fișierele scenei PORUMBEL: phone.sh stă în locul aplicației de sincronizare de pe telefon (copiază pozele în folderul urmărit, una câte una);
# pozele sunt JPEG-uri reale, mici (Pillow), cu nume ca în Open Camera. Totul se vede în scene (cat demo.conf, cat phone.sh).
PORUMBEL_CONF = '''# PORUMBEL — demo settings / setări pentru demonstrație
inbox = inbox
token = demo-token-0123456789
serve = false
watch = sync
open = manual
session_gap = 4
watch_interval = 1
'''
PORUMBEL_PHONE = '''#!/bin/bash
# stands in for the phone's sync app / ține locul aplicației de sincronizare de pe telefon
cd "$(dirname "$0")"
for f in IMG_20261114_135501 IMG_20261114_135512 IMG_20261114_135524; do cp camera/$f.jpg sync/; sleep 2; done
sleep 6
for f in IMG_20261114_141003 IMG_20261114_141011; do cp camera/$f.jpg sync/; sleep 2; done
'''
def prep_porumbel(work):
    from PIL import Image, ImageDraw
    (work / 'camera').mkdir(); (work / 'sync').mkdir()
    def page(path, label):
        im = Image.new('RGB', (240, 160), (250, 248, 240)); d = ImageDraw.Draw(im)
        for y in range(24, 140, 14): d.line((20, y, 220 - (y * 7) % 60, y), fill=(60, 60, 70), width=2)
        d.text((20, 6), label, fill=(120, 30, 30)); im.save(path, quality=70)
    for i, n in enumerate(['IMG_20261114_135501', 'IMG_20261114_135512', 'IMG_20261114_135524', 'IMG_20261114_141003', 'IMG_20261114_141011']): page(work / 'camera' / (n + '.jpg'), 'page %d' % (i + 1))
    page(work / 'sync' / 'IMG_20261113_101500.jpg', 'old')   # o poză veche, deja în folderul sincronizat
    (work / 'demo.conf').write_text(PORUMBEL_CONF, encoding='utf8')
    (work / 'phone.sh').write_text(PORUMBEL_PHONE, encoding='utf8'); (work / 'phone.sh').chmod(0o755)

VERSIONS = {'cuantor': 'cuantor 0.2.1', 'polytabletop': 'polytabletop 0.9.2', 'ecou-spectral-rs': 'ecou-spectral-rs 0.1.0'}  # CUANTOR nu are --version; versiunea e din Cargo.toml

def prep(slug, work):
    d = HERE / 'data'
    if slug == 'tezaur':
        shutil.copytree(d / 'lib', work / 'lib'); shutil.copy(d / 'draft.md', work)
    elif slug == 'veriga':
        shutil.copytree(d / 'site', work / 'site')
    elif slug == 'legatorocr':
        subprocess.run([sys.executable, '-I', str(HERE / 'make_pages.py'), str(work)], check=True)
    elif slug in ('martor', 'exif-curat', 'ecou-spectral-rs'):
        shutil.copytree(d / slug, work, dirs_exist_ok=True)
    elif slug == 'porumbel':
        prep_porumbel(work)
    elif slug == 'cartacolibri':
        shutil.copytree(d / 'lib', work / 'lib')
    elif slug == 'cuantor':
        (work / 'bell.qasm').write_text('OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[2];\ncreg c[2];\nh q[0];\ncx q[0],q[1];\nmeasure q -> c;\n', encoding='utf8')

def main():
    a = sys.argv[1:]; binroot = None
    if '--bin' in a:
        i = a.index('--bin'); binroot = pathlib.Path(a[i + 1]); del a[i:i + 2]
    only = a or list(SCENES)
    for slug in only:
        d, exe = BINS[slug]
        src = (binroot / exe) if binroot else PAR / 'chiuta' / d / 'target' / 'release' / exe
        if not src.exists():
            print('lipsește binarul', src); continue
        tmp = pathlib.Path(tempfile.mkdtemp(prefix='nd-'))
        work = tmp / 'demo'; work.mkdir(); (tmp / 'bin').mkdir()
        (tmp / 'bin' / exe).symlink_to(src)
        cc = tmp / 'bin' / 'cutc'  # taie liniile la N caractere (nu octeți), ca să nu rupă diacriticele
        cc.write_text("#!/usr/bin/env python3\nimport sys\nn = int(sys.argv[1])\nfor l in sys.stdin.buffer.read().decode('utf8', 'replace').splitlines(): print(l[:n])\n", encoding='utf8'); cc.chmod(0o755)
        prep(slug, work)
        env = dict(os.environ, PATH=str(tmp / 'bin') + ':' + os.environ['PATH'], LANG='C.UTF-8', NO_COLOR='1', TERM='dumb', COLUMNS='100', HOME=str(tmp))
        env.pop('TEZAUR_INDEX', None)
        scenes = []
        for cmds in SCENES[slug]:
            sc = []
            for c in cmds:
                p = subprocess.run(['bash', '-c', c], cwd=work, env=env, capture_output=True, text=True, errors='replace', timeout=600)
                out = (p.stdout + p.stderr).replace(str(work), '/home/demo').replace(str(tmp), '/home/demo')
                sc.append({'cmd': c, 'out': out, 'code': p.returncode})
                print(slug, '$', c[:70], '->', p.returncode, len(out), 'B')
            scenes.append(sc)
        ver = [VERSIONS[slug]] if slug in VERSIONS else subprocess.run([str(src), '--version'], capture_output=True, text=True).stdout.splitlines()[0:1]
        (HERE / 'captures' / (slug + '.json')).write_text(json.dumps({'slug': slug, 'version': ver[0] if ver else '', 'scenes': scenes}, ensure_ascii=False, indent=1), encoding='utf8')
        shutil.rmtree(tmp, ignore_errors=True)
main()
