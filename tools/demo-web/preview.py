#!/usr/bin/env python3
"""poster.jpg (640×360) și preview.webp (5 cadre 400×225) dintr-un mp4; un cadru aproape uniform (încărcare, tranziție) e sărit.
   preview.py video.mp4 poster.jpg t_poster preview.webp t1 t2 t3 t4 t5"""
import io, subprocess, sys
from PIL import Image, ImageStat
mp4, poster, tp, prev, *ts = sys.argv[1:]

def grab(t, size):
    for d in (0, 0.8, 1.6, -0.8, 2.4):
        png = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(max(0, t + d)), '-i', mp4, '-frames:v', '1', '-vf', f'scale={size}', '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True).stdout
        if not png: continue
        im = Image.open(io.BytesIO(png)).convert('RGB')
        if max(ImageStat.Stat(im.convert('L')).stddev) > 10: return im
        last = im
    return last

grab(float(tp), '640:360').save(poster, quality=85)
fr = [grab(float(t), '400:225') for t in ts]
fr[0].save(prev, save_all=True, append_images=fr[1:], duration=700, loop=0, quality=70, method=6)
