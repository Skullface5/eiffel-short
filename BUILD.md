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

## Project (updated 12-02)
Base = **~/Projects/eiffel-short** (cloned from ~/angers-short, which is the proven working copy of this
skill: R3F 9.8.2 / three 0.187 / remotion 4.0.548, and it already rendered a full `final.mp4`).
cartoon-short-test is the WRONG environment (R3F 8) — do not build there.
- Composition `EiffelShort`, folder `src/videos/eiffel/`, `TOTAL = 2789`.
- voice/voice.mp3 (the user's take), voice/voice.wav, voice/words.json, voice/sentence_times.json.
- `src/videos/eiffel/tower.ts` = `buildEiffelTower(parent, base, H, face)` — wired into world.ts at
  `(0, D0, 212), H 140`. Not yet seen rendered.
- `.github/workflows/render.yml` = 20-way chunk + assemble + mux + ntfy pings (topic `eiffel-r9x4k2`).
- `progress.sh [--watch]` = 1-minute status line.
- `scripts/eiffel-stills.mjs` = Linux still renderer (`node scripts/eiffel-stills.mjs EiffelShort out/x_ 300 0.5`).
- npm deps installing in the background in eiffel-short (needed for local stills).

## State
- [x] VO + words.json + sentence bounds
- [x] project base + deps + composition + pipeline
- [x] Eiffel Tower mesh
- [ ] **NEXT: rewrite `story.ts` for the 23 beats** (SHOTS/XFADE/FLASH_AT/CAMS/KICKS/DOF/FOREGROUND)
- [ ] **NEXT: rewrite `world.ts` update() + the sets** (plaza+tower, hotel, car park, police) — the
      current update() is bridge physics (deck bounce/snap/drop) and must be replaced
- [ ] **NEXT: `cast.ts` roles** (Lustig, dealers, Poisson, official, painters, modern pair)
- [ ] stills -> look iterate (local, once deps land)
- [ ] push to Skullface5/eiffel-short -> Actions chunked render -> final mp4

## Log
- 12-02 00:0x — found ~/angers-short (proven copy of the skill), cloned to eiffel-short, wired comp +
  VO + words, added tower.ts, wrote the Actions workflow + progress.sh, started npm ci.
- 12-02 01:0x — BLOCKER: on GitHub runners the 3D scene renders BLANK (flat #cfe3f2, the composition's
  own AbsoluteFill background) for both `remotion still` and `remotion render`. Ruled out by A/B:
  the tower (inputProps tower:false -> still blank), the post chain (post:{ink:false,...} -> still blank),
  and software-WebGL (gl:"angle" + flags {"enable-unsafe-swiftshader":true} -> still blank; the log
  shows ReadPixels and "still 150 2.8s", so WebGL DOES initialise and R3F DOES render a frame).
  No JS errors in the browser console.
  => NEXT: A/B the UNTOUCHED angers-short repo on today's runners (its out/final.mp4 is from 12-01 and is
  a correct scene). If angers is also blank now -> the runner/Chrome changed and the fix is render
  settings (drive chunks through the API with explicit chromiumOptions, or pin an older browser);
  if angers renders -> the difference is project config (deps/lock: @remotion/bundler+renderer were
  added to package.json) and to be bisected.
  Commit history on the repo has every step (Skullface5/eiffel-short, branch master).

