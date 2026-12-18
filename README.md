# Hearts Without Crowns

A family-friendly Nollywood animated movie in three episodes, made with Remotion, Three.js and free edge-tts Nigerian English voices.

Tunde, a billionaire heir, walks away from his cars, his gold watch and his status to look for a kind, humble woman. In a rainy Lagos market he meets Amaka, a dignified tailor and baker, and takes an honest job in her shop. When his ex Victoria tries to buy Amaka off with a cheque, Amaka refuses, and Tunde's father, Chief Adeyemi, blesses their union.

## Watch

| File | What |
| --- | --- |
| `out/movie.mp4` | The full movie (all three episodes), 720p |
| `out/movie-small.mp4` | The full movie at 480p, under 25 MB for phones |
| `out/ep1.mp4` | Episode 1: The Heir Who Walked Away |
| `out/ep2.mp4` | Episode 2: Flour, Thread and Laughter |
| `out/ep3.mp4` | Episode 3: The Cheque |

On a phone, open the file on GitHub and tap **Download raw file** (the ⋯ menu or the download icon).

## Cast and voices

| Character | edge-tts voice |
| --- | --- |
| Tunde | `en-NG-AbeoNeural` |
| Chief Adeyemi | `en-NG-AbeoNeural` (slower, lower pitch) |
| Amaka | `en-NG-EzinneNeural` |
| Victoria | `en-NG-EzinneNeural` (faster, higher pitch) |
| Mama Kemi | `en-NG-EzinneNeural` (slower, lower pitch) |

## Project layout

- `script/script.json`: the full screenplay, 3 episodes, 10 scenes.
- `script/generate_audio.py`: makes one MP3 per line with edge-tts, measures it with mutagen, and stores subtitle timings and a per-frame loudness curve that drives the mouths.
- `src/`: the Remotion project. `Scene3D.tsx` stages each scene (camera shots, entrances, props), `Character.tsx` builds the 3D characters, `Sets.tsx` the penthouse, market, shop and rooftop sunset, `Episode.tsx` the title cards, subtitles and audio.
- `public/audio/`: generated dialogue. `public/sfx/`: rain and music pad made with ffmpeg.

## Rebuild

```bash
npm install
pip install edge-tts mutagen
python3 script/generate_audio.py            # all episodes, or e.g. `... 2` for one
npx remotion render src/index.ts Episode1 out/ep1.mp4 --codec=h264
npx remotion render src/index.ts Episode2 out/ep2.mp4 --codec=h264
npx remotion render src/index.ts Episode3 out/ep3.mp4 --codec=h264
printf "file 'ep1.mp4'\nfile 'ep2.mp4'\nfile 'ep3.mp4'\n" > out/list.txt
ffmpeg -f concat -safe 0 -i out/list.txt -c copy out/movie.mp4
```

Preview in the browser with `npx remotion studio src/index.ts`.
