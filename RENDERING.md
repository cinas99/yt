# How to render a film

Source files for our videos. Everything needed to change the text or design and render again.

| Film | Folder | Composition ID |
|---|---|---|
| GPS and Einstein | `films/einstein-gps` | `EinsteinGps` |
| World's shortest flight | `films/shortest-flight` | `ShortestFlight` |
| Czwórki promo | `films/czworki-promo` | `CzworkiPromo` |
| Landed in 2024 | `films/time-travel-flight` | `TimeTravelFlight` |
| Closest to the stars | `films/closest-to-stars` | `ClosestToStars` |
| Feed your gut | `films/gut-food` | `GutFood` |
| How far is space? (3 min, widescreen) | `films/how-far-is-space` | `HowFarIsSpace` |
| One bite: food and health (3 min, widescreen) | `films/one-bite` | `OneBite` |
| What did we invent first? (3 min, widescreen) | `films/first-inventions` | `FirstInventions` |

## What is in a film folder

- `Composition.tsx`: the scenes, on-screen text and timing
- `captions.ts`: caption words with their times
- `public/mix.mp3`: finished voice, music and effects
- `lib3.tsx`: shared 3D code (3D films only)

## Set up once

Needs Git, Node.js 22 or newer, Python 3.10+ and FFmpeg.

```bash
git clone https://github.com/calesthio/OpenMontage.git
cd OpenMontage && make setup
cd remotion-composer
npm install three world-atlas topojson-client d3-geo gsap
mkdir -p projects && cp -R /path/to/yt/films/* projects/
```

## Render a film

Run inside `OpenMontage/remotion-composer`:

```bash
npx remotion render projects/gut-food/index.tsx GutFood gut-food.mp4 --public-dir="$PWD/projects/gut-food/public" --concurrency=1
```

Keep `--concurrency=1`. Rendering several frames at once caused flickering frames. `tools/glitch.py` scans a finished video for them.

## Notes

- `tools/` holds the Python scripts that made the voices, music and checks. Their paths match the original workspace, so they need small changes elsewhere.
- Finished MP4 files do not belong in Git. Keep them in cloud storage or attach them to a GitHub release.
- Never commit API keys or passwords.
- Voices: Kokoro (Apache 2.0) and Piper. Check the Piper voice licences before paid advertising.
