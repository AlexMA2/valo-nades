# Prompt: turn an MP4 lineup tutorial into ValoNades lineups in Supabase

Use this prompt with an AI coding agent that runs inside this repo and can run shell commands and
view images (for example Claude Code). Start it with:

> Process `lineups/inbox/<video>.mp4` following `docs/prompts/mp4-lineup-to-supabase.md`.
> Hints (optional): map = …, agent = …

---

## Your task

You receive an MP4 tutorial that shows one or more Valorant ability lineups. Extract every lineup in
it, build an upload manifest, show it to the user for approval, then upload it to Supabase with
`tools/lineup-uploader/upload.mjs`.

You cannot watch video directly. You read it as still frames that you make with
`tools/lineup-uploader/video-frames.mjs`, which needs ffmpeg. You do not hear the audio. If the
narration seems to carry information the frames lack, such as "jump throw" or "walk forward",
ask the user.

## Rules

- **Never invent data.** If you can't determine a field from the frames or the user's hints, ask.
  A wrong map or agent is worse than a question.
- **Check rights.** Only process videos the user recorded or has the right to use. If the video
  shows another creator's watermark or channel branding, ask before uploading frames from it.
- **Only lineupable abilities.** Valid agents, maps and abilities come from
  `src/app/shared/constants/abilities.ts` (`lineupable: true`). For Brimstone, that is only
  Incendiary (Q, slot 2). Other abilities are rejected by the uploader.
- **Upload is outward-facing.** Always run `--dry-run` and get the user's explicit "yes" first.
- **Stay in the work directory.** Write work files only under `lineups/`. Never commit them.

## Steps

### 1. Extract frames

```
node tools/lineup-uploader/video-frames.mjs extract "lineups/inbox/<video>.mp4"
```

This creates `lineups/work/<video-slug>/`:
- `sheets/sheet-NN.jpg`: 16 frames per image (one per second, by default), each with its
  timestamp in yellow. These give you the overview.
- `frames/fNNNNN.jpg`: single frames at 1280px. `index.json` maps each file to its second.

For long videos (over 10 minutes), use `--every=2` first, then look at single frames around the
moments that matter.

### 2. Understand the video

View the sheets in order. For each lineup in the video, write down:

| what | where to look |
| --- | --- |
| map | Title cards, loading screen, the in-game minimap (top-left), recognizable areas, user hints |
| agent and ability | Ability icons in the HUD (bottom), the ability's visual (Brimstone molly: incendiary canister and fire), title text |
| site or label | Overlay text, chapter titles, the target area (e.g. "A site default", "B main post-plant") |
| position moment | The second where the player is clearly standing at the throwing spot, or its reference corner |
| aim moment | The second where the crosshair is placed on the reference point, just before the throw |
| movements | Stand, crouch, walk, run or jump while throwing. A jump throw shows the view rising. Default is `stand`. |
| landing | Where the ability lands, which you'll use for the target point |

Then open single frames (`frames/...`) around each moment to pick the sharpest one. A typical
tutorial shows each lineup as: walk to spot → line up crosshair → throw → cut to landing.

### 3. Capture the two images per lineup

Choose a stable `id`: `<agent>-<map>-<site-label>` in kebab-case, e.g. `brimstone-ascent-a-default-postplant`.

```
node tools/lineup-uploader/video-frames.mjs grab "lineups/inbox/<video>.mp4" <posSeconds> lineups/captures/<map>/<id>-pos.png
node tools/lineup-uploader/video-frames.mjs grab "lineups/inbox/<video>.mp4" <aimSeconds> lineups/captures/<map>/<id>-aim.png
```

View both images. The aim image must show the crosshair on a recognizable reference. If it doesn't,
try timestamps up to 1 second before or after.

### 4. Estimate minimap coordinates

`position` (throw spot) and `target` (landing spot) are `{x, y}` percentages (0–100) of the app's
radar image `public/assets/valorant_radar_maps/<Map>_minimap.webp`. 0,0 is the top-left corner.

1. View the radar image and identify the area from step 2.
   - The in-game minimap in the frames may be rotated or centered on the player.
   - Match it by shapes (walls, boxes, doors, site layout), not by orientation.
2. Estimate x and y, then draw them:
   ```
   node tools/lineup-uploader/video-frames.mjs points <map> <posX> <posY> <targetX> <targetY> lineups/work/<video-slug>/<id>-points.png
   ```
3. View the preview: green is the position, red is the target. Adjust until the spots are right.
4. Record your confidence as `high`, `medium` or `low` in `extra.confidence`.

### 5. Write the manifest

Create `lineups/<video-slug>.json`. Use the format in `tools/lineup-uploader/lineups.example.json`:

```json
{
  "imagesDir": "./captures",
  "lineups": [
    {
      "id": "brimstone-ascent-a-default-postplant",
      "title": "A site default – post-plant molly",
      "map": "ascent",
      "agent": "Brimstone",
      "ability": "Q",
      "position": { "x": 31.5, "y": 24.2 },
      "target": { "x": 27.8, "y": 18.9 },
      "positionImg": "ascent/brimstone-ascent-a-default-postplant-pos.png",
      "aimImg": "ascent/brimstone-ascent-a-default-postplant-aim.png",
      "movements": ["stand"],
      "extra": { "confidence": "medium", "video": "<video file name>", "positionSecond": 12, "aimSecond": 15 }
    }
  ]
}
```

Then validate:

```
node tools/lineup-uploader/upload.mjs lineups/<video-slug>.json --dry-run
```

Fix every reported problem.

### 6. Ask for approval

Show the user:
- A table with one row per lineup: id, map, agent and ability, movements, position and aim seconds, confidence.
- The `*-points.png` previews, and the pos and aim captures for any lineup with `medium` or `low` confidence.
- Anything you are unsure about, as questions.

Then ask: "Upload these N lineups to Supabase as pending?"

### 7. Upload

Only after the user approves:

```
node tools/lineup-uploader/upload.mjs lineups/<video-slug>.json
```

This needs `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env`. Rows go in with
`status: "pending"`. Report what was inserted, skipped (already imported) and failed. Re-running
is safe.
