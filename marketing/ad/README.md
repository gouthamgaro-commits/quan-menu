# Quán ad maker

Makes the 30-second video ads and the posters from the real app: it orders from the sample
menu (`/m/demo`, at table 5, in English), captures each screen, and animates them in a phone
with captions.

| Output (in `.work/out/`) | Size | For |
|---|---|---|
| `quan-ad-vi-9x16.mp4`, `quan-ad-en-9x16.mp4` | 1080 × 1920 | TikTok, Reels, stories |
| `quan-ad-vi-4x5.mp4`, `quan-ad-en-4x5.mp4` | 1080 × 1350 | Facebook and Zalo feeds |
| `quan-poster-feed[-en].png` | 1080 × 1350 | feed posts |
| `quan-poster-story[-en].png` | 1080 × 1920 | stories |

Vietnamese (`vi`) speaks to vendors, with English under each caption. English (`en`) speaks to
visitors. The QR codes open the live sample menu. The payment scene uses a sample bank account,
only in the copy the captures come from, and it is blurred and labelled “MẪU · SAMPLE”.

Needs: `npm ci` in the repository root, `ffmpeg`, and Playwright with Chromium (set `CHROMIUM` to
the browser's path if Playwright can't find it).

```sh
cd marketing/ad
sh adapp.sh                          # 1. build a copy of the app in sample mode, on :3100
node capture.mjs                     # 2. capture the screens
node safe.mjs                        # 3. blur the sample bank QR and account
node render.mjs full vi 916          # 4. a video: vi|en, 916 (9:16) or 45 (4:5)
node posters.mjs                     # 5. the four posters
```

To check before a full render: `node render.mjs preview en 45 && node sheet.mjs` puts a few
stills on `.work/preview-sheet.png`. Captions and timings are in `stage.js`, the layout in
`stage.html`; the posters are `poster.html`.
