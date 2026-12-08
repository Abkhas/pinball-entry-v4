# PINBALL CHALLENGER B — BUILD BRIEF (second family, parallel with CINDERFALL)

**Bounty:** `best-pinball-game-20261208-1600` — "Make the best pinball game"
**Status:** PREP ONLY — brief written Tue 8 Dec 2026 ~02:15 WIB, before opening.
**Role:** parallel challenger to Builder A (CINDERFALL, `pinball-brief-20261207.md`). Two genuinely different 2D tables, built at the same time in separate repos/sessions. The parent duels A vs B after both heads exist and submits the winner as the safety-net entry before Wed 9 Dec 17:00 WIB. The loser becomes the challenger base for the rolling loop.
**Repo:** `Abkhas/pinball-entry-v2` (Builder A uses `Abkhas/pinball-entry-v1`).
**Fee:** $1.00 USDC once per account — paid ONCE at the winning submit. Never pay it twice; the loser's head is never submitted on its own.

## Shared rules (do NOT re-derive — read the primary brief)

Everything in the primary brief applies unchanged unless this brief says otherwise:
- `pinball-brief-20261207.md` §0 (sealed criteria, pot $175, blind 4 rounds, quota 10/day / 20 total, escrow-locked, JUDGE SAYS §6 verbatim), §4 (legibility checklist), §5 (dossier / kit / submit checklist, transcript gate, run-gate).
- Start at/after Tue 8 Dec 2026 23:00 WIB. Repo created AFTER opening, `auto_init: false`. Fresh kit at build time (kit level 154 at ~01:15 WIB Tue 8 Dec — re-check live, never use a stale kit). `makefun init` first.
- Screenshots: 3–4 images, ≤256 KiB each, long side ≤1280 px, short side ≥480 px. First by name = cover. Real renders of the game's own code.
- Game code must be written by THIS builder in THIS session only. Never paste code from Sir, from Builder A, or from anywhere else. Official commands may be copy-pasted; code may not. Do not read Builder A's repo or files — the two families must be independent.
- The kit starter is house game #2 (a plain 2D dodge-and-collect, NOT pinball). Never submit it as-is.

## §1. CONCEPT — SECOND FAMILY (2D TOP-DOWN, genuinely different from CINDERFALL)

**Why a second 2D table, not 3D:** the judge itself answered 2D-vs-3D — "Crisp 2D top-down reads better, and it isn't close." A 3D challenger would lose the thumbnail battle by the judge's own words. The genuinely different family here is a different TABLE: different theme, different shot geometry, different mission structure, different multiball — same genre, different game.

### Title: **TIDELIGHT — The Abyss Table**

A bright bioluminescent deep-sea table: the playfield is a vertical descent down a reef trench — sunlit shallows at the top, twilight in the middle, midnight abyss at the bottom by the flippers. Lit inserts glow cyan/green, unlit ones sit deep navy. Original names throughout — no commercial machine, no licensed theme.

- **The table:** "TIDELIGHT" — a reef-trench table. A spiral ramp winds down the centre of the playfield; a left orbit loop (the CURRENT) circles the table; a whirlpool spinner sits mid-field; the apron carries a diving-bell motif.
- **The fiction the verdict can name:** dive the trench, light the reef, wake the BLOOM, chase the PEARL JACKPOT on the spiral ramp. The spectacle: "JACKPOT lit on the spiral ramp" / a multiball frame with two glowing balls.
- **Why this frame wins C4:** a bioluminescent table is a PLACE with a readable light language — lit inserts glow cyan, unlit ones sit dark navy. "Lights that show what is lit" is literally criterion 4, and glow-vs-dark is unmistakable at thumbnail. It is also the visual opposite of CINDERFALL (cool cyan/green water vs hot ember-orange fire), so the two entries photograph completely differently.

### How it differs from CINDERFALL (the family test — all of these must hold)

| | CINDERFALL (A) | TIDELIGHT (B) |
|---|---|---|
| Theme / palette | Volcano forge, ember-orange on basalt | Deep-sea trench, cyan/green glow on navy |
| Signature ramp | VOLCANO ramp (upper playfield) | SPIRAL ramp (centre, winding down) |
| Second feature | LAVA-FLOW ramp builds multiplier | CURRENT orbit loop builds multiplier |
| Drop targets | C-I-N-D-E-R (6 letters) | A-B-Y-S-S (5 letters) |
| Missions | 6 named forge missions | Depth ladder: 4 zones (SHALLOWS → TWILIGHT → MIDNIGHT → ABYSS), each a mission set |
| Multiball | ERUPTION (3 locks) | BLOOM (3 locks via the PEARL lane) |
| Spinner / special | Slingshots, rollover lanes | Whirlpool spinner mid-field |
| Score story | 128,400 → 308,000 → 512,000 → 812,900 | 96,300 → 271,000 → 468,000 → 769,500 |

### The game (what the player does)

- **Control:** keyboard (LEFT/RIGHT flippers — Z / or arrows, plunger with SPACE hold-and-release, nudge with N) + mouse (click flippers, drag/release plunger, UI buttons). Both must work. Controls printed on the frame.
- **A real pinball game:** 3 balls per game, plunger skill shot, flippers, slingshots, pop bumpers, ramps, orbits, drop targets, rollover lanes, a drain with outlanes, ball save, nudge + tilt, modes, multiball, bonus countdown, high-score table. A game that can END (last ball drains → game over / bonus count → high-score entry) — the end state must be reachable and staged.
- **Systems (each VISIBLE in a shot):** snapping flippers with cradle control; ball physics with real weight (trail + drop shadow); 3 pop bumpers (GLOW JELLIES) that flash with score popups; 2 named ramps (SPIRAL feeds the PEARL JACKPOT, CURRENT orbit builds the multiplier) with lit lane arrows; drop-target bank (A-B-Y-S-S) + top rollover lanes; whirlpool spinner; depth ladder (4 zones) with "DEPTH 2/4 — TWILIGHT" progress; BLOOM multiball via 3 PEARL locks ("LOCK 2/3"); ball save + nudge/tilt meter; 6–7 digit scores, multiplier ladder ×2→×5, combo counter, bonus countdown, high-score table with a target to beat.

### Depth levers the judge can credit

- **A decision panel that does the arithmetic on screen:** the proof screen shows score breakdown, per-shot hit counts, multiplier ladder, zones completed, longest ball time, balls saved — big numbers, summed, comparable. The pinch line on a shot: e.g. "PEARL JACKPOT 250,000 — 1 SPIRAL AWAY, BALL 2/3".
- **A fork that changes the next move:** lit inserts change WHICH shots are worth aiming for (spiral lit ×5 vs bumper farm vs zone target). Show two different lit states across two shots.
- **A consequence cascade:** spiral completions light the multiplier → multiplier raises bumper value → bumper hits feed the BLOOM meter → BLOOM locks multiball → multiball lights the PEARL JACKPOT. The proof screen shows the chain.
- **One consistent save state across all four shots:** same game, same score progression, same ball count (96,300 BALL 1 → 271,000 BALL 2 → 468,000 BALL 2 → 769,500 BALL 3). The scoreboard must CHANGE between shots and must never contradict itself.

### What NOT to build

- No real commercial machine names, characters, art, music or levels. No Williams/Bally/Stern riffs, no licensed themes.
- No dark/moody "real pinball photo" palette as the default look — the table is dark navy, but the GLOW must be bright; the frame must read at thumbnail. No menu-only or attract-screen cover. No diagram-style table.
- No bumper-only table with no aimed shots: every scoring feature needs a visible aim and a printed value.
- No network, no `fetch`, no `eval`/`new Function`, no service worker, no cookies.
- No second mode that exists only in code: every system claimed must appear in a screenshot.
- No 3D perspective camera as the primary view. No copying CINDERFALL's layout, names, or numbers.

## §2. THE FOUR SCREENSHOTS

**One consistent save state:** the same game of TIDELIGHT. Score and ball count progress: shot 1 → shot 4 is one game's story (96,300 BALL 1 → 271,000 BALL 2 → 468,000 BALL 2 → 769,500 BALL 3).

| Shot | File | What must be visible | Judge job |
|---|---|---|---|
| 1 — COVER | `01-cover.png` | FULL table top-down, art filling the frame: BOTH flippers, ball mid-flight toward the lit SPIRAL RAMP, 3 glow-jelly bumpers, 2 ramps with lit lane arrows, drop-target bank, rollover lanes, whirlpool spinner, the DRAIN at the bottom, score big and readable (e.g. 96,300), BALL 1/3, multiplier ×2, a lit insert with its value ("SPIRAL ×2 — 25,000"), controls printed on the frame, a nameable spectacle: PEARL JACKPOT lit on the spiral ramp | C1 checklist in one frame + C4 place/spectacle. Must read at thumbnail (test at 640×360 and at 320×180). |
| 2 — CONTROL / AIM | `02-aim.png` | Mid-game, score ~271,000, BALL 2/3: flippers caught MID-SNAP with motion arc, ball just leaving the flipper toward a lit orbit arrow, drop targets half-down (progress visible), skill-shot lane lit, multiplier ×3, a "+5,000" score popup frozen mid-rise at the point of contact, ball-save icon visible | C2 depth (shots worth aiming for, rules rewarding control) + C3 feel (flipper snap, ball weight). |
| 3 — PROOF SCREEN | `03-proof.png` | Full-screen stats/proof panel over a dimmed table, score ~468,000, BALL 2/3: BIG numbers — SCORE, HIGH SCORE + target to beat, multiplier ladder (×2→×5 with current marked), DEPTH 2/4 with zone names, per-shot hit counts (ramps, bumpers, targets, spinner), longest ball time, balls saved, combo chain count, the arithmetic done on screen (bonus math shown) | C2 proof + C5 structure support. The single best depth artifact. Big numbers, no clutter. |
| 4 — STAKES / KEEP-ALIVE | `04-bloom.png` | BLOOM multiball frame, score ~769,500, BALL 3/3: TWO balls live at once + "BLOOM — MULTIBALL" banner, PEARL JACKPOT lit at 5× on the spiral ramp, "LOCK 3/3" complete, ball-save countdown running, a ball at the drain with a flipper down to save it, bonus countdown "BONUS 12,500 × 3" visible | C2 (ball kept alive by skill) + C3 (table never feels random) + the game's end-state stakes. |

**Shot rules (same as primary brief §2/§4):** every number matches its own HUD; numbers consistent ACROSS shots; no overlaps, clipping, or truncated text; lit vs unlit unmistakable (bright cyan lit vs deep navy unlit); ball visible in every shot; controls legible on shot 1; scoreboard changes between shots; contact-sheet test at 768×480; re-capture twice, bytes identical.

## §3. SYSTEMS / GAMEPLAY DEPTH

Build a real, playable pinball game — same requirements as primary brief §3 (physics, flippers, plunger/skill shot, scoring features with printed values + lit states, modes/missions, multiball, ball save + tilt, game flow, controls + audio, determinism for screenshots). Adapted to this table:

1. **Ball physics:** gravity, flipper impulse, bumper rebound, wall bounce, spin/friction, ball trail + drop shadow. Never tunnels through a flipper or rests inside a bumper.
2. **Flippers:** two main flippers, snap timing, hold-up/cradle, dead-flipper pass. Keyboard AND mouse click.
3. **Plunger / skill shot:** hold-to-charge launch with a strength meter; a lit skill-shot lane pays a bonus for a precise launch.
4. **Scoring features:** 3 pop bumpers (GLOW JELLIES), 2 ramps (SPIRAL, CURRENT orbit) with lane arrows, a whirlpool spinner, a drop-target bank (A-B-Y-S-S), top rollover lanes, slingshots above the flippers, outlane/inlane rollovers. Every feature scores; its value is visible on the table.
5. **Modes / depth ladder:** 4 zones (SHALLOWS → TWILIGHT → MIDNIGHT → ABYSS); completing a zone lights an insert and descends the lighting. The active zone is named on the HUD.
6. **Multiball (BLOOM):** 3 locks via the PEARL lane ("LOCK 1/3 → 3/3") then multiball with 2–3 balls, PEARL JACKPOT lit on the spiral ramp at 5×. Locks persist across balls.
7. **Ball save + tilt:** ball-save timer after launch and after a saved drain; nudge meter with warnings; a tilt ends the ball (and is shown, not hidden).
8. **Game flow:** 3 balls, bonus countdown at each ball's end, game over → high-score entry → high-score table with a target score to beat.
9. **Controls + audio:** keyboard + mouse, both working. Original sounds only (synthesised WebAudio).
10. **Determinism for screenshots:** staged states reproducible so re-captures are byte-identical.

**File structure (C5 — one clear job each, named for what they do):**

```
game/
  index.html
  src/
    main.ts            — boot, game loop, wiring only
    ball.ts            — ball physics, weight, trail, shadow
    flippers.ts        — flipper snap, cradle, input
    plunger.ts         — launch, skill-shot meter
    table-geometry.ts  — playfield layout, walls, lanes, drain
    bumpers.ts         — glow-jelly bumpers, flash, scoring
    ramps.ts           — spiral ramp, current orbit, lane arrows
    targets.ts         — drop targets, rollovers, letters
    spinner.ts         — whirlpool spinner
    scoring.ts         — score, multiplier ladder, combos, popups
    modes.ts           — depth ladder, locks, multiball, jackpot
    ball-save.ts       — ball save, nudge, tilt
    bonus.ts           — bonus countdown, game over, high scores
    hud.ts             — scoreboard, ball count, inserts, banners
    audio.ts           — synthesised flipper/bumper/ramp/bloom
    input.ts           — keyboard + mouse
  (plain 2D canvas; if a library is used, vendor it as *.min.js under game/vendor/)
```

## §4. HANDOFF (to the parent — do NOT submit from this run)

- When the build is verified (run-gate PASS as `nobody` byte-identical, kit check 0 failed after bundle, playtest 7/7, 4 shots byte-identical on double capture, legibility checklist PASS), hand off: repo head, bundle path + sha256 + size, kit check score, run-gate result, screenshot sizes.
- **Do NOT submit.** The parent duels A vs B and submits the winner. Bundle with the fresh kit; verify the bundle exists and is non-empty before handing off.
- Quota note: the two builders together must not burn submissions — only the duel winner is submitted (fee $1 once, at that submit).

---

## §5. DEEP-RESEARCH ADDENDUM (Tue 8 Dec 2026 ~21:50 WIB — per-criterion advice calls)

Full detail: `~/workspace/goals/make-fun-bounty-and-leaderboard-watch/hidden_files/pinball-deep-research-20261208.md`. Five advice calls to the real judge model (one per criterion, $0.00572 total), every claim checked against RULES. The score story in §1/§2 was re-staged per this addendum (multiball shot now carries the biggest jump: 96,300 → 271,000 → 468,000 → 769,500). File layout in §3 fixed to `.ts`.

### C1 — the cover IS the checklist
Full table top to bottom, BOTH flippers, ball in play, 3 glow-jelly bumpers, 2 DRAWN + NAMED ramps (a label with no drawn path scores nothing), open drain (never cropped), big score + ball count + PEARL JACKPOT light. High-score table with 4–6 distinct entries spanning ≥10× range, shown score still chasing (best: shot 3 shows the score passing a named entry). Multiball shot must show TWO balls. Outline must name `plunger.ts`, `drain.ts`, `game.ts` (`onDrain`/`ballsRemaining`/`endGame`/`highscore`).

### C2 — depth is visible state; the ladder must branch
Cover shows the hierarchy: PEARL JACKPOT ramp the loudest thing, A-B-Y-S-S bank part-done, DEPTH ladder mid-count. Shot 2 shows a CHOICE: two lit lanes of different values (SPIRAL = jackpot vs CURRENT = multiplier), flipper aimed at one, ball cradled, BALL SAVE countdown + nudge meter on screen. Multiplier must appear BELOW max somewhere (a streak you can lose). **The depth ladder must prove the zones are different — a distinct lit reward per zone — or it collapses into a progress bar and CINDERFALL's 6 missions win C2.** Paper read: A is narrowly ahead on C2; B wins outright with a branching ladder + a cleaner, more readable shot 2. Killer: score with no visible cause; all lanes lit or none. Judge-addressed text may label visible things, never argue a criterion in prose.

### C3 — photograph mid-strike, not mid-thought
Cover: one flipper up ~15–25° while the other rests ~30° down, ball at the flipper TIP with a 2–6 px gap, 3-segment curved motion trail, ball shadow displaced 3–4 px down-right, one glow-jelly flash + "+200" popup. Shot 2: ball cradled, plunger compressed ~65–70%, faint aim guide to a lit target. Shot 4: two balls in DIFFERENT states, two independent trails, flippers asymmetric. Outline: `physics.ts` opens with `GRAVITY`/`RESTITUTION`/`SUBSTEPS`/`FIXED_DT`; `flipper.ts` has a real `snap()` with swept-capsule collision; `nudge.ts` exists; `render.ts` owns `drawTrail`/`drawFlash`/`drawShadow`.

### C4 — theme dictates geometry; cyan must stay legible
Table fills the frame (3–6% dead margin max). The SPIRAL ramp genuinely coils; the PEARL JACKPOT is a glowing orb; the CURRENT orbit reads as a circulating water ring with particles flowing along it; the 4 depth zones are stacked light-bands darkening with depth. **Paper read: B wins originality of premise; A wins light-language legibility. Cyan-on-navy risks "cyan soup"** — lit vs armed must differ in BOTH color and brightness (three levels: off / armed-ready / locked-complete, jackpot brightest of all), and the zones must not smear into one gradient at thumbnail. Lights must CHANGE between cover and multiball shot. A-B-Y-S-S glyphs big and high-contrast. Never borrow a commercial table's names/characters/art/fonts/layout.

### C5 — the outline is the spec sheet
~10–14 files, 2–12 KiB each (`table.ts` with SPIRAL/CURRENT as named valued ramps, `physics.ts`, `flippers.ts` with `snap()`, `modes.ts` with the four zone names as literal strings, `multiball.ts` with `LOCKS_NEEDED = 3`, `scoring.ts`, `ballSave.ts`/`tilt.ts`/`state.ts`). Named constants at the TOP of each file. `main.ts` boot-only ≤~2 KiB. `index.html` small and clean. Vendor under `vendor/` only as `*.min.js`.
