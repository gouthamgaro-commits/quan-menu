# Lay the rendered shots end to end as one numbered image sequence, then grade, title and mux with ffmpeg.
import os, subprocess, sys
EDIT = [('establish', 0, 120), ('market', 0, 105), ('stealth', 0, 96), ('sword', 12, 112), ('bow', 0, 108),
        ('troll', 0, 66), ('skeletons', 0, 66), ('demon', 0, 66), ('god', 0, 120), ('title', 0, 150)]
HOLD = 36  # hold the last title frame
os.makedirs('seq', exist_ok=True)
for f in os.listdir('seq'): os.remove(os.path.join('seq', f))
n = 0; t = 0.0
for name, a, b in EDIT:
    print(f'{name:10s} {t:7.3f}s')
    for i in range(a, b):
        os.symlink(os.path.abspath(f'final/{name}/f{i:04d}.jpg'), f'seq/{n:05d}.jpg'); n += 1
    t += (b - a) / 30
for _ in range(HOLD):
    os.symlink(os.path.abspath(f'final/title/f0149.jpg'), f'seq/{n:05d}.jpg'); n += 1
DUR = n / 30
print('frames', n, 'duration', round(DUR, 3))

# cards: (file, in, out, fade-in, fade-out)
CARDS = [('c1', 0.9, 3.6, 0.6, 0.5), ('c2', 4.3, 7.2, 0.5, 0.45), ('c3', 7.75, 9.05, 0.35, 0.3), ('c4', 10.9, 12.45, 0.35, 0.35),
         ('c5', 14.25, 15.3, 0.3, 0.3), ('m1', 17.7, 19.72, 0.12, 0.22), ('m2', 19.9, 21.92, 0.12, 0.22), ('m3', 22.1, 24.12, 0.12, 0.22),
         ('c6', 24.7, 26.95, 0.45, 0.4), ('c7', 27.1, 28.15, 0.3, 0.25), ('title', 28.6, DUR, 0.9, 0), ('cta', 30.4, DUR, 0.7, 0)]
args = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-stats', '-y', '-framerate', '30', '-i', 'seq/%05d.jpg']
for c, *_ in CARDS: args += ['-loop', '1', '-framerate', '30', '-t', f'{DUR:.3f}', '-i', f'cards/{c}.png']
args += ['-i', 'score.wav']
fc = ['[0:v]scale=1920:1080:flags=lanczos,eq=gamma=1.06:contrast=1.04:saturation=1.08,'
      f'fade=t=in:st=0:d=0.8,fade=t=out:st={DUR - 0.7:.3f}:d=0.7,format=yuv420p[v0]']
prev = 'v0'
for k, (c, a, b, fi, fo) in enumerate(CARDS, 1):
    f = f'[{k}:v]format=rgba,fade=t=in:st={a}:d={fi}:alpha=1'
    if fo: f += f',fade=t=out:st={b - fo:.3f}:d={fo}:alpha=1'
    fc.append(f + f'[c{k}]')
    rise = 14 if c not in ('m1', 'm2', 'm3') else 0
    y = f"'{rise}*(1-min(1,max(0,(t-{a})/0.7)))'" if rise else '0'
    fc.append(f"[{prev}][c{k}]overlay=x=0:y={y}:eval=frame:enable='between(t,{a},{b + 0.05})'[v{k}]")
    prev = f'v{k}'
na = len(CARDS) + 1
fc.append(f'[{na}:a]atrim=0:{DUR:.3f},acompressor=threshold=-26dB:ratio=3.5:attack=6:release=220:makeup=5,'
          f'loudnorm=I=-15:TP=-1.5:LRA=10,afade=t=in:st=0:d=0.3,afade=t=out:st={DUR - 1.2:.3f}:d=1.2[a]')
out = sys.argv[1] if len(sys.argv) > 1 else 'crows_of_ravenmoor_trailer.mp4'
args += ['-filter_complex', ';'.join(fc), '-map', f'[{prev}]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
         '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-t', f'{DUR:.3f}', out]
subprocess.run(args, check=True)
print('wrote', out)
