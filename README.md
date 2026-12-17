# yt

Everything needed to run the channel: topics, tools, skills and the source of every film.

| Where | What it is |
|---|---|
| `CLAUDE.md` | The rules Claude follows for every film |
| `topics.csv` | Topics, stages, scores and results |
| `stack.yaml` | Which tools are on or off |
| `skills/` | Film recipe options (`przepis.md`) and attention rules (`attention.md`) |
| `docs/` | The control panel as a website |
| `lib/` | Reusable parts, such as moving words with GSAP |
| `films/` | One folder per film |
| `tools/` | Voice, music, rendering and checking scripts |
| `RENDERING.md` | How to render a film on your own computer |

The control panel is where you make changes. `topics.csv` and `stack.yaml` are copies of it, so the panel wins if they differ.

Finished MP4 files stay out of this repo because GitHub blocks files over 100 MB.

## Put the panel online with GitHub Pages

1. In the repo open **Settings > Pages**.
2. Under **Branch** choose `main` and `/docs`, then **Save**.
3. After a minute or two the panel is at `https://cinas99.github.io/yt/`.

The page is public: anyone with the address can read the starting topics in `docs/data.json`. GitHub's free plan also needs the repo itself to be public. Changes made on the page stay in that browser, so use **Pobierz kopię** for backups. To update the starting data, replace `docs/data.json` with that backup.
