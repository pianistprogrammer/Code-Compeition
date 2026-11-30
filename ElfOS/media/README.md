# ElfOS — competition pitch video

| file | what it is |
| --- | --- |
| `elfos-pitch.mp4` | The 3-minute pitch: **2:07.6**, 1920 × 1080, 30 fps, H.264 + AAC, 10.7 MB |
| `elfos-pitch.srt` | English subtitles, timed to the narration that is actually in the file |

## What it is

A screen-recorded product pitch with narration, as the brief asks: it presents the
idea, explains the concept, demonstrates the working prototype, and briefly covers
the AI tools and technologies used.

The picture is **real footage of this application**, captured at 1920 × 1080 from a
static production build. Nothing on screen is a mockup, and no figure was typed in
afterwards — every number shown was read back from the running page during the take
and recorded alongside the footage:

| shot | verified on screen |
| --- | --- |
| Overview | 73% ready · 740 / 1,320 delivered · 240 gifts at risk |
| Bellhaven SL-021 | 240 gifts · deadline 18:45 · original 24 min / 76 exposure |
| North Star comparison | proposed 32 min / 12 exposure |
| After dispatch | delivered still **740** |
| Two `+5m` steps | **920** |
| Five more `+5m` steps | **1,160** (Bellhaven 18:32, 13 min early) |

The take logged **zero page and console errors**.

## How it was made

1. `npm ci`, `npm run build:static`, then `vite preview` on `127.0.0.1:4173` — the
   single-origin static mode from the production guide, so no API calls appear.
2. Playwright drove the real UI at 1920 × 1080 and recorded video, holding each shot
   for the length of the line it accompanies. A soft ring is drawn under the pointer
   because Playwright does not capture the OS cursor.
3. Narration was generated per scene (`say`, UK English), then measured with `ffprobe`.
   **The edit is driven by those timings**: each scene is cut to its narration plus a
   short hold, so the voice never runs past its picture.
4. Captions and the closing card were rendered in the browser and composited with
   ffmpeg, which in this environment has no `drawtext`/`libass`. The closing card uses
   the repository's real `public/brand/wordmark.svg`, not a redraw.

## Honest limitations

- The voice is **macOS `say` (Daniel, UK)** — clear and correctly pronounced, but
  synthetic, not a human read.
- There is **no music bed**; narration and interface sound only.
- The film runs **2:07**, well inside the 3:00 ceiling but shorter than a typical
  2:45 pitch. Adding music and longer holds would use that headroom.

## Rebuilding

The sources live in `.cache/video-production/` (gitignored): `project/` holds the
scene script, capture scripts, caption renderer and `assemble.py`; `capture/` holds
the takes; `audio/` the narration. Re-running `assemble.py` reproduces this file
deterministically from those inputs.
