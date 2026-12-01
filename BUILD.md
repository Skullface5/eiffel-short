# Eiffel Tower Con — build brief (cartoon-3d-short skill)

Vertical short, 1080x1920 @30fps, final export 2K 1440x2560 (`--scale 1.3333`).
Length: **92.2 s (2789 frames)** — user chose option A (keep the slow take).
Render: chunked on GitHub Actions, never on the laptop.

## Source
Free Claude skill `cartoon-3d-short` (mromidev/claude-animated-shorts), installed at
`~/.claude/skills/cartoon-3d-short/`. Template copied to `~/Projects/cartoon-short-test/src/videos/eiffel/`.

## Voice + timings — DONE
- `voice.mp3` — 92.96 s, ElevenLabs "Mark - Natural Conversations" pvc s50/sim75/v4.
- `vo/words.json` (275 words) + `vo/sentence_times.json` (23 line bounds) via `vo/align_en.py` (Gemini line bounds).
- Transcript verified word-for-word against the script.
- `TOTAL = 2789` frames (92.967 s); audio 92.96 s, diff 0.007 s (the mux guard needs < 0.30 s).

## Beat map (23 lines -> frames @30fps)
| # | in s | out s | frames | line stub |
|---|------|-------|--------|-----------|
| 1 | 0.00 | 4.10 | 0-123 | con man sold the tower for scrap |
| 2 | 4.10 | 7.40 | 123-222 | six months later, sold it again |
| 3 | 7.40 | 9.40 | 222-282 | he owned none of it |
| 4 | 9.80 | 10.40 | 294-312 | Paris. |
| 5 | 10.40 | 20.00 | 312-600 | 36 years old, rusting, expensive, meant to be temporary |
| 6 | 20.00 | 24.60 | 600-738 | printed fake letterhead, signed himself a director |
| 7 | 24.60 | 31.90 | 738-957 | invited the dealers to a palace hotel, gave them a secret |
| 8 | 31.90 | 34.20 | 957-1026 | seven thousand tons of iron |
| 9 | 34.20 | 35.10 | 1026-1053 | highest bidder |
| 10 | 35.10 | 36.70 | 1053-1101 | tell no one |
| 11 | 36.70 | 44.70 | 1101-1341 | walked them up the tower; painters at work |
| 12 | 44.70 | 52.00 | 1341-1560 | Poisson paid a bribe, then the price in cash |
| 13 | 52.00 | 56.10 | 1560-1683 | luckily, too embarrassed to go to the police |
| 14 | 56.10 | 59.30 | 1683-1779 | unluckily, Lustig wasn't finished |
| 15 | 59.30 | 62.60 | 1779-1878 | the lie worked because it was almost true |
| 16 | 62.60 | 69.30 | 1878-2079 | built to be temporary; saved in 1909 by radio |
| 17 | 69.30 | 73.20 | 2079-2196 | the man in a car park with a phone at a tenth the price |
| 18 | 73.20 | 78.40 | 2196-2352 | you buy it; you can't go to the police |
| 19 | 78.40 | 80.40 | 2352-2412 | a con doesn't take your money |
| 20 | 80.40 | 82.20 | 2412-2466 | it lets you hand it over |
| 21 | 82.20 | 85.60 | 2466-2568 | six months later, back with the same letterhead |
| 22 | 85.60 | 88.00 | 2568-2640 | this time, a dealer went to the police |
| 23 | 88.00 | 92.20 | 2640-2766 | the first one never did — Paris never knew |

## Sets the story needs
1. **Eiffel Tower hero** — lattice iron tower (four legs -> platform -> shaft -> top); the Champ-de-Mars plaza at its base.
2. **Seine riverside + Haussmann town** — REUSE `buildTown` (already a riverside town) with a Paris palette (cream/ochre facades, slate mansard roofs).
3. **Hôtel de Crillon** — a grand palace facade on a square (its own paint palette).
4. **Hotel office interior** — a room: desk, chairs, window light, the dealers seated (beats 6-10).
5. **Modern car park insert** — the analogy (beat 17-18): a lot, a car, two figures, a phone.
6. **Police hint** — beats 22-23 (a station door / a desk).

## Reuse vs rewrite
- **KEEP as-is:** `toon.ts` (Canvas2D Pen API, characters), `ink.ts`, `lensblur.ts`, `grade.ts`, `lights.ts`, `shade.ts`, `cardshade.ts`, `paint.ts` (painted textures), `Bridge.tsx` (composer/post chain).
- **REWRITE:** `story.ts` (SHOTS/CAMS/DOF/KICKS/FOREGROUND for our beats), `cast.ts` (roles: Lustig, dealers, Poisson, official, painters, modern pair), `world.ts` (drop the bridge/towers/chains/bolts; add the Eiffel Tower, the Crillon, the interior, the car park; keep sky/lights/river/fog posing).
- **ADAPT:** `build.ts` `buildTown` (Paris moment/palette), `flagTex` -> tricolore.

## World interface (do not change — Bridge.tsx depends on it)
```ts
const world = new World(kit);                    // from "./world"
target.copy(world.update(id, f, cam, scene));    // returns the look-at Vector3
noInkFallback(world.root);
```

## Render pipeline
- Local stills only (`npx remotion still`) — the laptop must not render full video.
- `.github/workflows/render-eiffel.yml`: 20-way chunk matrix + stitch + mux (clone of `render-hf.yml`),
  20 concurrent jobs on this public repo, ntfy ping per chunk for live progress.
- Progress: ntfy topic + a local `progress` helper polling `gh run`.

## State
- [x] VO + words.json + sentence bounds
- [x] template copied to src/videos/eiffel/
- [ ] world: Eiffel Tower + Paris sets
- [ ] story.ts beats/cams
- [ ] cast.ts roles
- [ ] Root.tsx composition `EiffelShort`
- [ ] stills -> look iterate
- [ ] Actions chunked render -> final mp4

## Log
- 12-02 00:0x — scaffold + timings done; starting the world (tower + Paris sets).
