# Lineup uploader

Bulk-imports lineups into Supabase (`nades` table + `nades-images` bucket), in the same shape the
Submit Nade form produces. Agents, maps and which abilities are lineupable are read from the app's
own source files (`src/app/shared/...`), so the tool and the app always agree.

## Setup

Create `.env` at the repo root. It is already gitignored.

```
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service role key>   # Supabase → Project Settings → API. Never put this in the Angular app.
YOUTUBE_API_KEY=<key>                          # optional, only for discover-youtube.mjs
```

To get a YouTube key: Google Cloud Console → enable **YouTube Data API v3** → Credentials → API key.
The free quota is 10,000 units a day. Each search costs 100 units, so a run over all 13 maps costs about 1,300.

## Workflow

1. **Discover (optional).** Find source videos and create draft entries, one per video chapter:
   ```
   node tools/lineup-uploader/discover-youtube.mjs --agent=Brimstone --ability=Q --out=lineups/brimstone.json
   ```
   Add `--map=ascent` to search one map. If the output file already exists, its entries are kept.
2. **Capture.** Reproduce each lineup in a custom game and take your own screenshots: one of where you
   stand (`positionImg`) and one of where you aim (`aimImg`). Save them under `imagesDir`.
3. **Fill in** `position` and `target` as `{x, y}` percentages (0–100) of the minimap image
   (`public/assets/valorant_radar_maps/<Map>_minimap.webp`). These are the same coordinates the
   Submit Nade form saves when you click the map.
4. **Validate**, then upload:
   ```
   node tools/lineup-uploader/upload.mjs lineups/brimstone.json --dry-run
   node tools/lineup-uploader/upload.mjs lineups/brimstone.json
   ```
   Rows are inserted with `status: "pending"` (use `--status=approved` to change that). Draft entries
   that are still incomplete are listed with the reason and skipped. Re-running is safe, because each
   `id` is stored in `metadata.extra.importId` and skipped if it was already imported.

## From an MP4 tutorial (AI-assisted)

Put the video in `lineups/inbox/` and ask your AI agent:

> Process `lineups/inbox/<video>.mp4` following `docs/prompts/mp4-lineup-to-supabase.md`.

The agent uses [`video-frames.mjs`](video-frames.mjs), which needs ffmpeg (`winget install Gyan.FFmpeg`):

| command | what it does |
| --- | --- |
| `extract <video> [--every=1]` | Frames plus timestamped 4x4 contact sheets in `lineups/work/<video>/` |
| `grab <video> <seconds> <out.png>` | Saves one full-resolution frame, to use as `positionImg` or `aimImg` |
| `points <map> <px> <py> <tx> <ty> <out.png>` | Draws position (green) and target (red) on the radar, to check coordinates |

`lineups/inbox/` and `lineups/work/` are gitignored.

## Manifest fields

| field | notes |
| --- | --- |
| `id` | Unique, stable slug. Used for de-duplication. |
| `map` | A `MapEnum` value, e.g. `ascent`. |
| `agent` | An `AgentEnum` value, e.g. `Brimstone`. |
| `ability` | `1`–`4` or `C`/`Q`/`E`/`X`. Must be `lineupable` in `abilities.ts` (Brimstone: `Q` Incendiary). |
| `position`, `target` | `{x, y}` from 0 to 100. |
| `positionImg`, `aimImg` | Local png/jpg/webp paths, relative to `imagesDir`. URLs are rejected on purpose. |
| `movements` | Any of `stand`, `walk`, `run`, `jump`, `crouch`. |
| `title`, `source`, `extra` | Optional. Stored in `metadata.extra`, so you can credit the creator or link the video. |

## Why the tool doesn't download from YouTube or lineup sites

YouTube's Terms of Service forbid downloading videos or scraping its pages outside the official API.
Lineup sites own their screenshots and write-ups. This tool reads public metadata through the
official API, stores a link back to the source, and uploads only images you captured yourself.
