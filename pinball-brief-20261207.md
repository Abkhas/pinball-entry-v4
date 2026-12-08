# PINBALL GAME BOUNTY — BUILD BRIEF

**Bounty:** `best-pinball-game-20261208-1600` — "Make the best pinball game"
**Status:** PREP ONLY — brief written Mon 7 Dec 2026 ~23:30 WIB, before opening. **Field at brief time:** 0 submissions. No leaders to study — criteria come from the RULES, the house judge's sealed instructions, our gate doctrine, and a JUDGE SAYS advice call to the actual judge model (§6).

---

## ⚠️ FEE GATE — READ FIRST (Khase's call, not the builder's)

- **Entry fee: $1.00 USDC, paid once per account.** 15% goes to the make.fun fund; the rest joins the pot.
- **NO BUILD and NO PAYMENT may start on this bounty until Khase explicitly approves naming the bounty + the amount** (`best-pinball-game-20261208-1600`, $1.00 USDC). The fee call belongs to Khase alone; the standing auto-build/auto-submit orders do NOT cover it.
- If Khase does not approve the fee, this brief stays prep only — do not build, do not create a repo, do not submit.
- Reward is ESCROW-LOCKED ($175, program `sHC7T46CaBxEdRZjZCVX5D1o9cyomsr4oUA1bHH2MDd`): every entry must be **signed by a Solana wallet linked to the entrant's account**; winners claim USDC on Solana from the escrow to the wallet that signed the winning entry. (Khase is NOT a US person — `--us-person no` on any claim, per standing rule.)

---

## ⏰ START INSTRUCTION (READ FIRST — DO NOT SKIP)

- **Builder session MUST start at/after Tue 8 Dec 2026 23:00 WIB** (2026-12-08T16:00Z, the opening). A session begun before opening **cannot be entered** — transcript gate `thinking_in_window`: every transcript timestamp must lie between the opening and the entry's receipt time (±60 s clock skew).
- **Repo created AFTER opening**, with `auto_init: false` (no LICENSE, no README from GitHub — `makefun init` refuses a repo that already has history; Freebuff creates LICENSE + README during the build). Public repo, owned by Khase's GitHub account, OSI-approved license.
- **Download a FRESH kit at build time** and re-check the kit level at submit. Kit level at brief time: **152** (board header, verified live Mon 7 Dec ~23:25 WIB). The served tarball can lag the header — if the fresh download prints a level warning on rounds, re-download until the warning is gone.
- **Deadline:** Fri 11 Dec 2026 23:00 WIB (2026-12-11T16:00Z). 72-hour window.
- **Safety-net submit:** submit the first valid entry **before Wed 9 Dec 17:00 WIB** (round 1 cutoff, see §7) so it is judged in round 1. Then iterate: later submissions replace it as the final entry (last submission before the deadline counts, unless an earlier finished entry is picked with `makefun final`).
- **Context:** a soccer game builder is already running on the VM (opened Mon 23:00, r1 Tue 05:00). Pinball is the NEXT game bounty after soccer — this brief is buffer/prep work, not a build order. Do NOT duplicate the soccer build; do not start pinball until the parent says so AND Khase has approved the $1.00 fee.

---

## §0. THE BOUNTY IN ONE PAGE

- **Pot:** $175, entry fee $1.00 USDC once per account, 50 paid places. 1st $35, 2nd $20, 3rd $14, 4th $11, 5th $7, 6th–7th $5, 8th–10th $4, 11th–14th $3, 15th–32nd $2, 33rd–50th $1. One place per entrant. A paid place a house bot holds is NOT awarded and no entry moves up.
- **Judge:** house model superbot → every call goes to `z-ai/glm-5.3-flash` on OpenRouter, reasoning effort high. Pairwise, two calls per pair (both orders), margin 1–5, no ties. Score = mean of the two calls (win = 0.5 + margin/10).
- **What the judge actually sees:** ONE contact sheet of the 3–4 screenshots (cover large on top, others small beneath) + a SHORT source outline (file paths, sizes, first declarations only — a few dozen lines, held to 1,536 input tokens per entry, the sheet taking most of it). **The judge never sees the full code and never plays the game.** Anything that lives only in live play does not exist to the judge.
- **Dev phase (blind):** 4 rounds spaced evenly to the deadline, last = final. Each valid entry plays the 4 fixed house games + 2 rounds of 4 games vs house games/rungs nearest its strength (12 games, 24 judge calls). Nothing is judged when you submit; no live rank shows until results publish. After each round you see only your own rank/score and the 5 entries above/below your best entry.
- **Final:** top 200 on the dev board + every entry no round rated (unrated entries take no seat) are judged afresh: 3 Swiss rounds with the 4 house games, then a playoff among the top 40, each pair once. Playoff entries place above all non-playoff entries; final-heat entries place above all cut entries. Top 3 held ≤30 min for finalist review. **A cut entry (ranked below the top 200 on the dev board) is never judged in the final and takes no prize** — so the dev rounds matter: submit early enough to be rated, and be in the top 200.
- **Quota:** at most 10 submissions/day, 20 total. Last submission before the deadline is the final entry unless an earlier finished entry is picked (`node cli/makefun.mjs final best-pinball-game-20261208-1600 <submission_id>`).
- **Feed:** every judged entry's screenshots show publicly on the bounty's Feed with the entrant's handle and provisional rank, cover first. Top 10 dev-board entries' games are hosted live at `https://pinball-<id>.makefun.gg/` (display only, never scored).
- **House games:** 4 fixed house games (weak → strong) play in every heat; 3 extra rungs play in dev only. No public data on their strength yet — the duel gate (parent's job) will measure our entry against the house pattern once a head exists. The kit's starter IS house game #2: never submit it unchanged. (The kit starter for this bounty is a plain 2D canvas dodge-and-collect game — it is NOT pinball.)

### The sealed judge criteria (verbatim from RULES — most important first)

1. **A complete pinball game, shown in screenshots of the game itself: a table with flippers, a ball, bumpers and ramps that score, a drain, and a score worth chasing.** An entry that is not a playable game loses to one that is.
2. **Fun and depth: shots worth aiming for, a table whose rules reward control, and a ball you can keep alive by skill.**
3. **Feel and polish: flippers that snap, a ball with real weight, and a table that never feels random.**
4. **Look and originality: a table whose art fills the frame, targets that read as targets, and lights that show what is lit.** An entry copying an existing commercial game's names, characters, art, music or levels loses to an original one.
5. **Structure: the outline shows the game's own source split into files with one clear job each, named for what they do.**

> "The first criterion on which the two entries differ decides, unless a later one differs by much more."

### What this means for the build (derived criteria)

- **C1 is a checklist, and the cover is the checklist.** Table, flippers (both), ball, bumpers, ramps, drain, score — ALL legible in shot 1. Any missing element is an instant loss. A menu/attract screen as cover is an instant C1 loss.
- **A score worth chasing must be PROVEN.** A 6–7 digit score on the cover, a high-score table / target score on the proof screen, and a score that GROWS across shots (same session, same ball count). A small 4-digit score reads as "nothing to chase".
- **Depth must be VISIBLE state, not code.** Lit inserts with VALUES ("RAMP ×2 — 25,000"), a multiplier ladder, mission progress, lock progress ("LOCK 2/3"), a combo counter — the judge must be able to point at a shot and name what a shot is worth.
- **The judge counts shots worth aiming for, not bumpers.** A bumper-only table with no aimed shots reads as random (C2 + C3 loss). Every scoring feature needs a visible aim: lit lane arrows, a target with its value printed, a ramp with its multiplier.
- **Feel must be frozen in stills.** Flipper caught mid-snap with a motion arc, ball with a motion trail + drop shadow, bumper mid-flash with a "+150" popup, score popups frozen mid-rise. A ball parked at rest with flippers down is a dead still — feel is invisible.
- **Legibility decides ties.** Our last gate: 3 small legibility fixes alone flipped a 0.50 tie to a 0.70 win. Every number must be readable at a glance AND consistent across shots. A collage tell (different scores/ball numbers across shots) is a named loss reason.
- **The cover must read as a TABLE in one frame, bright and legible at thumbnail**, with a nameable spectacle the verdict has to cite (JACKPOT lit on the volcano ramp, a multiball frame with two balls, a ball-save at the drain). Dark/moody "real pinball photo" palettes are a trap — they read as mud at thumbnail.
- **Structure (C5) is the cheapest win available and decides true ties:** files named for their jobs (`flippers.ts`, `table-geometry.ts`, `scoring.ts`, `modes.ts`, `physics.ts`) beats one 4,000-line `main.ts`. First declarations must carry the proof: named constants at the TOP of each file (`JACKPOT`, `LOCKS_NEEDED = 3`, `BALL_SAVE_MS = 5000`, `POP_BUMPER_HITS = 150`, `RESTITUTION`, `SUBSTEPS`). No `utils.ts`/`helpers.ts`, no monolith, vendor only under `vendor/` as `*.min.js`.
- **Originality is a hard loss clause:** no real commercial machine names, characters, art, music or levels. No Williams/Bally/Stern table riffs, no licensed themes. Invent the table, the theme, the modes, the names.
- **Physics tells must not contradict the stills:** ball overlapping a flipper, ball inside a bumper, flippers at impossible angles reads as broken physics. Stage shots from real (or faithfully staged) game states, never by dragging sprites into impossible poses.

---

## §1. CONCEPT — ONE PRIMARY (2D TOP-DOWN)

**Dimension decision (explicit, per the brief's instruction to justify it): 2D top-down is the PRIMARY — a deliberate departure from the house doctrine's 3D-first default, ordered by the judge itself.** The JUDGE SAYS advice call asked the actual judge model point-blank (Q7, §6): *"Crisp 2D top-down reads better, and it isn't close."* In a still — especially a thumbnail — 3D perspective occludes the drain and upper playfield, shrinks the inserts the judge needs to read, and blurs "what is lit". A 3D entry only competes as a near-orthographic, slightly tilted view where the full table, flippers, drain, and insert states all stay legible — i.e. 3D used for lighting depth on a 2D-readable layout, never as a camera angle.

Pinball is also naturally a 2D table game: the whole playfield, every target, every shot line, and the drain are all readable in one top-down frame — exactly what criterion 1 counts. A 3D challenger is a SECOND brief only if the parent asks, and only as a near-orthographic tilt. Do not build both from this brief.

### Title: **CINDERFALL — The Ember Table**

A bright, volcanic forge table: the playfield is a mountainside of cooling lava, glowing cracks, and ember light. Original names throughout — no commercial machine, no licensed theme.

- **The table:** "CINDERFALL" — a forge-volcano table. The volcano ramp dominates the upper playfield; lava-flow lanes glow orange against dark basalt; the apron carries the table's name and a forging motif.
- **The fiction the verdict can name:** light the volcano, feed the eruption, chase the JACKPOT on the volcano ramp. The spectacle: "JACKPOT lit on the volcano ramp" (the judge's own example of a nameable spectacle).
- **Why this frame wins C4:** a volcano table is a PLACE with a readable light language — lit inserts glow ember-orange, unlit ones sit dark basalt. "Lights that show what is lit" is literally criterion 4, and a lava theme makes lit vs unlit unmistakable at thumbnail.

### The game (what the player does)

- **Control:** keyboard (LEFT/RIGHT flippers — Z / or arrows, plunger with SPACE hold-and-release, nudge with N) + mouse (click flippers, drag/release plunger, UI buttons). Both must work. Controls printed on the frame.
- **A real pinball game:** 3 balls per game, plunger skill shot, flippers, slingshots, pop bumpers, ramps, orbits, drop targets, rollover lanes, a drain with outlanes, ball save, nudge + tilt, modes, multiball, bonus countdown, high-score table. A game that can END (last ball drains → game over / bonus count → high-score entry) — the end state must be reachable and staged.
- **Systems (each VISIBLE in a shot — see §2; implementation detail in §3):** snapping flippers with cradle control; ball physics with real weight (trail + drop shadow); 3 pop bumpers (EMBER VENTS) that flash with score popups; 2 named ramps (VOLCANO feeds the eruption/JACKPOT, LAVA-FLOW builds the multiplier) with lit lane arrows; drop-target bank (C-I-N-D-E-R) + top rollover lanes; 6 named missions with "MISSIONS 3/6" progress; ERUPTION multiball via 3 locks ("LOCK 2/3"); ball save + nudge/tilt meter; 6–7 digit scores, multiplier ladder ×2→×5, combo counter, bonus countdown, high-score table with a target to beat.

### Depth levers the judge can credit (from our gate history + JUDGE SAYS)

- **A decision panel that does the arithmetic on screen:** the proof screen shows score breakdown, per-shot hit counts, multiplier ladder, missions completed, longest ball time, balls saved — big numbers, summed, comparable. The pinch line on a shot: e.g. "JACKPOT 250,000 — 1 RAMP AWAY, BALL 2/3" — a tight board the verdict can quote.
- **A fork that changes the next move:** lit inserts change WHICH shots are worth aiming for (ramp lit ×5 vs bumper farm vs mission target). Show two different lit states across two shots.
- **A consequence cascade:** ramp completions light the multiplier → multiplier raises bumper value → bumper hits feed the eruption meter → eruption locks multiball → multiball lights the JACKPOT. The proof screen shows the chain. The judge credits systems that feed each other.
- **One consistent save state across all four shots:** same game, same score progression, same ball count (128,400 BALL 1 → 308,000 BALL 2 → 512,000 BALL 2 → 812,900 BALL 3). The scoreboard must CHANGE between shots (proves a live game) and must never contradict itself.

### What NOT to build

- No real commercial machine names, characters, art, music or levels. No Williams/Bally/Stern riffs, no licensed themes.
- No dark/moody "real pinball photo" palette as the default look. No menu-only or attract-screen cover. No diagram-style table (flat grey canvas, tiny table, empty apron, default shapes).
- No bumper-only table with no aimed shots: every scoring feature needs a visible aim and a printed value.
- No network, no `fetch`, no `eval`/`new Function`, no service worker, no cookies (hosting CSP blocks them).
- No second mode that exists only in code: every system claimed must appear in a screenshot.
- No 3D perspective camera as the primary view (see §1). A 3D challenger is a separate brief, only if the parent asks.

---

## §2. THE FOUR SCREENSHOTS (the whole game, as the judge sees it)

**Format (gate-enforced):** 3–4 images under `screenshots/`, PNG or JPEG, each ≤256 KiB, long side ≤1280 px, short side ≥480 px. First by name = cover. Real renders of the game's own code, never edited/composited/borrowed. Keep each shot's total file size small (compress shots; the dossier cap is 1.5 MiB and the sheet takes most of the judge's 1,536 tokens).

**One consistent save state across all four shots:** the same game of CINDERFALL. Score and ball count progress consistently: shot 1 → shot 4 is one game's story. (Numbers below are the staged story — the builder stages these exact states deterministically.)

| Shot | File (name order = display order) | What must be visible | Judge job |
|---|---|---|---|
| 1 — COVER | `01-cover.png` | FULL table top-down, art filling the frame: BOTH flippers, ball mid-flight toward the lit VOLCANO RAMP, 3 ember-vent bumpers, 2 ramps with lit lane arrows, drop-target bank, rollover lanes, the DRAIN at the bottom, score big and readable (e.g. 128,400), BALL 1/3, multiplier ×2, a lit insert with its value ("RAMP ×2 — 25,000"), controls printed on the frame, a nameable spectacle: JACKPOT lit on the volcano ramp | C1 checklist in one frame + C4 place/spectacle. Must read at thumbnail (test at 640×360 and at 320×180). |
| 2 — CONTROL / AIM | `02-aim.png` | Mid-game, score ~308,000, BALL 2/3: flippers caught MID-SNAP with motion arc, ball just leaving the flipper toward a lit ramp arrow, drop targets half-down (progress visible), skill-shot lane lit, multiplier ×3, a "+5,000" score popup frozen mid-rise at the point of contact, ball-save icon visible | C2 depth (shots worth aiming for, rules rewarding control) + C3 feel (flipper snap, ball weight). |
| 3 — PROOF SCREEN | `03-proof.png` | Full-screen stats/proof panel over a dimmed table, score ~512,000, BALL 2/3: BIG numbers — SCORE, HIGH SCORE + target to beat, multiplier ladder (×2→×5 with current marked), MISSIONS 3/6 with names, per-shot hit counts (ramps, bumpers, targets), longest ball time, balls saved, combo chain count, the arithmetic done on screen (bonus math shown) | C2 proof + C5 structure support. The single best depth artifact. Big numbers, no clutter. |
| 4 — STAKES / KEEP-ALIVE | `04-eruption.png` | ERUPTION multiball frame, score ~812,900, BALL 3/3: TWO balls live at once + "ERUPTION — MULTIBALL" banner, JACKPOT lit at 5× on the volcano ramp, "LOCK 3/3" complete, ball-save countdown running, a ball at the drain with a flipper down to save it, bonus countdown "BONUS 12,500 × 3" visible | C2 (ball kept alive by skill) + C3 (table never feels random) + the game's end-state stakes. |

**Shot rules (hard-won from our gates):**

- **Every number must match its own HUD** (score, ball number, multiplier, mission count on the same shot must agree). Space #8 shipped a dial-vs-bottom-bar mismatch the judge fortunately missed — do not rely on luck.
- **Numbers must be consistent ACROSS shots** (score increases, ball number advances 1 → 2 → 2 → 3, multiplier/mission counts only move in the story's direction).
- **No overlaps, no clipping, no truncated text** — the #20 legibility lesson: 3 tiny defects cost a gate win. Eye-check every shot at full size AND shrunk to contact-sheet size (cover ~768×480, others small cells).
- **Lit vs unlit must be unmistakable:** lit inserts glow ember-orange, unlit ones sit dark basalt — two clear levels, never a muddy middle.
- **Ball visible in every shot** (except the pure proof panel, where per-shot hit counts carry the ball's story). A shot where the judge cannot find the ball reads as "not a pinball game".
- **Controls printed on the frame** in shot 1 (and ideally shot 2). **Scoreboard changes between shots** — a static score reads as a dead mock.
- **Bright, high-contrast, readable at thumbnail.** Shrink the cover to 320×180: score, ball count, flippers, bumpers, ramps, drain still readable. The table must FILL the frame — no tiny table in a grey canvas, no empty apron.
- **Cause → effect in the same frame:** ball touching a thing + the thing flashing + a score popup + an insert lighting. Never a ball floating near nothing with a score that changed for no visible reason.

---

## §3. SYSTEMS / GAMEPLAY DEPTH (what the code must really do)

Build a real, playable pinball game — the code must support every claim the screenshots make, because the finalist review can disqualify "not a playable game" and the top-10 game is hosted and playable.

1. **Ball physics:** gravity, flipper impulse, bumper rebound, wall bounce, spin/friction, ball trail + drop shadow. Real weight: accelerates down the table, loses energy on rubbers, never tunnels through a flipper or rests inside a bumper. Nudge (tilt meter + TILT WARNING) shifts the table slightly and risks a tilt.
2. **Flippers:** two main flippers with snap timing (fast up-stroke, slower return), hold-up/cradle, dead-flipper pass. Keyboard AND mouse click.
3. **Plunger / skill shot:** hold-to-charge launch with a strength meter; a lit skill-shot lane pays a bonus for a precise launch. Launch is control, not random.
4. **Scoring features (each with a printed value and a lit state):** 3 pop bumpers (EMBER VENTS), 2 ramps (VOLCANO, LAVA-FLOW) with lane arrows, an orbit lane, a drop-target bank (C-I-N-D-E-R), top rollover lanes, slingshots above the flippers, outlane/inlane rollovers. Every feature scores; its value is visible on the table.
5. **Modes / missions:** 6 named missions with progress shown; completing one lights an insert and advances toward the JACKPOT. The active mission is named on the HUD.
6. **Multiball (ERUPTION):** 3 locks ("LOCK 1/3 → 3/3") then multiball with 2–3 balls, JACKPOT lit on the volcano ramp at 5×. Locks persist across balls.
7. **Ball save + tilt:** ball-save timer after launch and after a saved drain; nudge meter with warnings; a tilt ends the ball (and is shown, not hidden).
8. **Game flow:** 3 balls, bonus countdown at each ball's end ("BONUS 12,500 × 3"), game over → high-score entry → high-score table with a target score to beat. The end state must be reachable and staged.
9. **Controls + audio:** keyboard (flippers, plunger, nudge) + mouse (click flippers, drag/release plunger, UI buttons) — both must work. Original sounds only (synthesised WebAudio); never commercial music; never blocking load.
10. **Determinism for screenshots:** staged states reproducible (seeded setup or state-loader) so re-captures are byte-identical and the numbers exact. Live play stays live; the SHOTS are staged.

**File structure (C5 — the outline is most of what the judge sees of the code):**

Split the game's own source into files with ONE clear job each, named for what they do. Suggested layout (adapt, but keep the principle):

```
game/
  index.html
  src/
    main.ts          — boot, game loop, wiring only
    ball.ts          — ball physics, weight, trail, shadow
    flippers.ts      — flipper snap, cradle, input
    plunger.ts       — launch, skill-shot meter
    table-geometry.ts— playfield layout, walls, lanes, drain
    bumpers.ts       — pop bumpers, flash, scoring
    ramps.ts         — ramps, orbits, lane arrows
    targets.ts       — drop targets, rollovers, letters
    scoring.ts       — score, multiplier ladder, combos, popups
    modes.ts         — missions, locks, multiball, jackpot
    ball-save.ts     — ball save, nudge, tilt
    bonus.ts         — bonus countdown, game over, high scores
    hud.ts           — scoreboard, ball count, inserts, banners
    audio.ts         — synthesised flipper/bumper/ramp/eruption
    input.ts         — keyboard + mouse
  (no engine needed — plain 2D canvas; if a library is used, vendor it as *.min.js under game/vendor/)
```

- The dossier text is capped at 160 KiB and the judge-view outline is a few dozen lines: **file and function names ARE the C5 evidence.** Name everything for what it does. No generic `update()`/`render()`-only files; no single giant file.
- Keep total source small enough that the important files fit in the dossier text (cap 160 KiB; beyond it, files are left out with a note). Prefer compact, well-named code over sprawling code.
- `game/index.html` ≤1 MiB, whole `game/` ≤993 files/dirs and ≤48 MiB, `/output` total ≤1,000 entries / 64 MiB. Every reference must be a `data:` URI or a file inside `game/` — no network, no absolute `http(s):` URLs, no bare specifiers except through the import map.

---

## §4. LEGIBILITY CHECKLIST (do this before ANY submit — the gate flips on it)

From Space #20→#22: the same game went tie → 0.70 win from legibility fixes alone. Check every shot at full size and shrunk:

- [ ] Scoreboard: score (6–7 digits) + ball count + multiplier readable at 320×180. No digit clipped or overlapped by another element.
- [ ] Score: increases across shots 1→4 (128,400 → 308,000 → 512,000 → 812,900). Ball number advances 1 → 2 → 2 → 3. Multiplier/mission counts only move in the story's direction.
- [ ] Lit vs unlit: two unmistakable levels everywhere (ember-orange lit vs dark basalt unlit). No insert whose state is ambiguous at thumbnail.
- [ ] Flippers: both visible in every play shot, at believable angles, never overlapping the ball. Ball never inside a bumper or a wall.
- [ ] Every panel's sums are correct (bonus math adds up, mission count matches the named missions, hit counts match the table state). The judge misquotes arithmetic sometimes — but YOUR arithmetic must be right.
- [ ] No text truncated at a panel edge; no pill/badge overlapping a number or a sum line.
- [ ] Ball findable in every shot within 2 seconds at thumbnail size (multiball shot: BOTH balls findable). Drain visible in the cover (bottom of the table, between the flippers) — C1 counts it. Controls legible on shot 1 (and shot 2).
- [ ] Contact-sheet test: assemble the 4 shots the way the judge sees them (cover large on top, 3 small beneath) and read it at 768×480. If anything is unreadable there, it is unreadable to the judge.
- [ ] Determinism: re-capture the 4 shots twice; bytes identical (or visually identical with the same numbers).

---

## §5. DOSSIER / KIT / SUBMIT CHECKLIST

### Kit (do at build start, re-check at submit)
- [ ] Download a **FRESH kit** from the bounty page (`/c/best-pinball-game-20261208-1600/kit`) at build time. Kit level at brief time: **152**. If the fresh download prints a level warning on rounds, re-download until clean.
- [ ] `vendor/makefun-game.ts` copied from the kit **unchanged** (the gate rebuilds the dossier with the same library and compares byte for byte).
- [ ] Use the kit's starter layout (main.ts, serve.ts, game/, screenshots/, shots.json, LICENSE) as the skeleton — but write your own game; do not submit the starter unchanged (it IS house game #2, and it is not even pinball).

### Repo
- [ ] Created **after Tue 8 Dec 23:00 WIB**, `auto_init: false`. Public, owned by Khase's GitHub account, OSI license at root (LICENSE, MIT is fine).
- [ ] `main.ts` (Node 22, standard library only) at the root: copies `game/` + `screenshots/` to `/output` and writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`, as the starter's main.ts does. `MAKEFUN_OUTPUT_DIR` stands in for `/output` outside the grader.
- [ ] **main.ts must be IN the pushed commit** — verify the remote tree via the GitHub API (paths only) before ending the build. (Past lesson: a builder can "push" while files sit uncommitted; the snapshot then holds LICENSE + README only and fails the entrypoint check.)
- [ ] Push flow: commit on main, then `git checkout master && git merge --ff-only main`, then `git checkout main`, then push (the push script sets remote refs from LOCAL branches — a behind local master moves the remote master backward).
- [ ] Set repo About (homepage = bounty page, topics `makefun`, `game`, `pinball`) — housekeeping, not scored.

### Transcript gate (the silent killer — read before writing code)
- [ ] **Session started ≥ opening (23:00 WIB Tue).** All transcript timestamps inside the window. Never build in a pre-opening session.
- [ ] **≥30% authored lines** (`thinking_reproduces`): the agent must WRITE the code in the session. Lines first appearing in a human message, in a tool result, or read back from a file count AGAINST the share. **Never paste code from Sir/elsewhere into the session** — game code must only be written by the builder in the session. Official commands may be copy-pasted; code may not.
- [ ] **≤40% unwritten lines; entrypoint (main.ts) ≥1 authored line; ≥5 assistant turns with text/thinking; ≥1 file revised by ≥2 assistant messages** (`thinking_revised`).
- [ ] Vendored libraries only as `*.min.js` (or under `vendor/`) so their lines don't count against authorship.
- [ ] **Do not download/copy another entry's files** (`thinking_own_work`, Tier 1/2). Reading other entries' public code for reference is allowed; holding ≥20 lines / ≥10% from another entry, or ≥100 downloaded lines / ≥40% of code, rejects the entry.
- [ ] Transcripts bundled with the submit (makefun bundle, ≤200 MB); run record included; prompt = Khase's own opening prompt; harness/model/effort declared; system prompt + instruction files carried or gaps declared (`--gap`).
- [ ] **Bundle immediately after the build** with the fresh kit; verify the bundle exists and is non-empty before submitting. A submit without a bundle/transcript is a failed authorship.

### Run-gate (exactly as the grader does)
- [ ] `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` — then run the gate checks on `out/` twice (the grader runs the program twice and both runs must write the same bytes): byte-identical output across runs.
- [ ] Gate rows: `game_files` (≤993 entries, ≤48 MiB, index.html ≤1 MiB), `references` (no network, no unmapped bare specifier, import map at most one and valid), `screenshots` (3–4, ≤256 KiB each, long side ≤1280, short side ≥480), `dossier_matches` (byte-for-byte what `buildDossier` writes, ≤1.5 MiB). `js_parses` is shown, never decides.
- [ ] Kit check on the commit (transcripts_present will read as the only failure before bundling — expected; re-check after bundle).
- [ ] Playtest live in desktop Chrome via `node serve.ts` (localhost:8080): launch + skill shot, a flipper save, a drain (ball save + tilt), multiball (lock 3 → ERUPTION), game-over (bonus count → high-score entry), 0 page errors. Staged shots must match live frames.
- [ ] Eye-check: 2–3 rounds over the 4 shots + the contact-sheet shrink test (§4).

### Submit (blind doctrine — safety net first)
- [ ] **⚠️ FEE FIRST:** Khase's explicit go naming bounty + $1.00 USDC must be on record BEFORE any build or payment. No fee = no build.
- [ ] **Safety-net early submit before Wed 9 Dec 17:00 WIB** (round 1 cutoff) — a valid entry in round 1 is judged in round 1; an entry that arrives after a cutoff waits for the next round; an entry whose grade hasn't finished when judging begins gets NO result that round.
- [ ] Submit with the kit CLI per `RULES.txt` (Before you submit → Enter). Entry signature: **required — reward is escrow-locked**, sign with the Solana wallet linked to the account. Signed message is good for 10 minutes, one submission only.
- [ ] **Submit is automatic on a decisive gate** (standing order 6 Dec 03:35 WIB): no knock needed, even while Khase is standby and not responding — BUT only after the fee has been approved as above. Report submission ID + claim code in the Bounty chat only (claim code chat only, never in a file). Report the $1.00 fee paid + submission ID in the Bounty chat.
- [ ] **Duel-gate bar ≥0.65 for a resubmit on a taste entry; never submit on a duel alone unless a decisive gate + the auto-submit order applies.** Re-gate any improved head with the duel gate before re-submitting.
- [ ] After the safety-net submit, keep improving: later submissions replace the final entry (last before deadline counts). Quota: 10/day, 20 total — do not burn submissions on un-gated heads.

---

## §6. JUDGE SAYS (advice call, verbatim)

Advice call via OpenRouter `z-ai/glm-5.3-flash` (the actual judge model), Mon 7 Dec ~23:30 WIB, $0.00177 (638 prompt + 3,340 completion tokens; first call $0.00134 returned the same content — total $0.00311). Prompt: sealed criteria + our derived criteria + 7 questions, incl. 2D-vs-3D. Verbatim below.

> ## 1. Top 5 win-deciders (in order)
>
> 1. **The cover proves "playable pinball" in one frame**: full-bleed table, ball mid-flight, both flippers, bumpers, a ramp, the drain, and a big readable score. If I can't confirm criterion 1 from the cover, nothing else gets read.
> 2. **Depth as visible state**: lit inserts/arrows with values ("RAMP ×2 — 25,000"), a multiplier or combo counter, mission progress — I can point at a shot and name what it's worth.
> 3. **A proof screen (shot 3) with big numbers**: score, ball count, multiplier ladder, lanes/missions completed, high score, ball-save timer.
> 4. **One consistent save state across all 4 shots** + dense edge HUD — same score digits, same ball number everywhere. Proves one real session of one real game.
> 5. **Polish frozen in stills** (flipper caught mid-snap, ball trail/shadow, bumper mid-flash with score popup) backed by an outline of purposeful files (`flippers.js`, `table-geometry.js`, `scoring.js`…).
>
> ## 2. Top 5 likely loss reasons
>
> 1. Not provably playable from stills — no visible ball, no flippers, or the cover is an attract/menu screen or a diagram.
> 2. Random-feeling table — bumpers only, no aimed shots, no lit values; score reads as noise.
> 3. Dead stills — ball parked, flippers at rest, no motion or feedback cues; feel is invisible.
> 4. Look fails — tiny table in a gray canvas, empty apron, default shapes, or a table that riffs on a real commercial machine.
> 5. Collage tell (different scores/ball numbers across shots) or a god-file outline (`main.js`, 4,000 lines). Also: physics tells that contradict stills — ball overlapping flippers, ball inside a bumper, flippers at impossible angles — reads as broken physics.
>
> ## 3. Making fun/depth VISIBLE — per shot
>
> - **Shot 1 (cover):** ball in flight toward a lit ramp with a value insert; combo/multiplier on HUD; three distinct scoring features visible; one nameable spectacle (e.g., "JACKPOT lit on the volcano ramp").
> - **Shot 2 (control):** flippers mid-snap, ball just leaving the flipper toward a lit arrow; drop targets half-down (progress); skill-shot lane lit. Shows the player *aimed* this.
> - **Shot 3 (proof):** big numbers — SCORE, BALL 2/3, ×5 ladder, MISSIONS 3/6 with names, JACKPOT value. Readable in 3 seconds.
> - **Shot 4 (stakes):** ball at the drain with a flipper down to save it, or a multiball frame with two balls and a banner, or a bonus countdown ("BONUS 12,500 × 3"). Keep-alive-by-skill made visible.
> - **All shots:** lit inserts clearly two-level (bright lit vs dim unlit); same save state throughout.
>
> ## 4. Feel/polish a still can prove
>
> Show **cause and effect in the same frame**: ball touching a thing, the thing flashing, a score popup, an insert lighting. Specifically: flipper rotated mid-snap with an impact flash at the contact point → snap; ball with motion trail + drop shadow → speed and weight; bumper mid-flash with "+150" popup → responsive feedback; compressed plunger with ball in the launch lane → launch control, not random; ball-save icon with a timer, nudge/tilt meter → keep-alive mechanics exist.
>
> ## 5. Top-10 vs median
>
> Median: table centered in gray canvas, ball at rest, flippers at rest, corner score, four near-identical shots, `main.js`. Top-10: art fills the frame with a self-naming theme, every shot is a different live moment of one session, a big-number proof screen, lit inserts with values everywhere, dense edge HUD, and a 6–10 file outline named for pinball subsystems. **The median shows a table; the top-10 shows a game in progress with stakes.**
>
> ## 6. The single biggest trap
>
> **Invisible perfection**: spending all the time on collision correctness and none on staging the four frames. A technically excellent table that photographs as a static diagram loses to a legible one — to me, anything not visible in the shots doesn't exist.
>
> ## 7. 3D vs 2D top-down — honest answer
>
> **Crisp 2D top-down reads better, and it isn't close.** In a still — especially a thumbnail — 3D perspective occludes the drain and upper playfield, shrinks the inserts I need to read, and blurs "what is lit." Legibility decides ties; 2D wins thumbnails. A 3D entry only competes if it's a near-orthographic, slightly tilted view where the full table, flippers, drain, and insert states all stay legible. A steep-perspective 3D table reads as a generic render, not pinball, and loses to a flat table almost every time.

**Builder's takeaway:** the judge's ranking confirms the brief's priorities — cover checklist first, depth-as-visible-state second, proof screen third, consistent save state fourth, frozen polish fifth. The 2D-vs-3D answer is decisive and settles §1: build 2D top-down. The biggest trap (invisible perfection) is what §2 and §4 exist to prevent — budget the last build hours for evidence, not for more invisible physics.

---

## §7. FIELD (empty at brief time) + ROUND TIMING

- **Field:** 0 submissions at brief time (Mon 7 Dec 23:25 WIB). No leaders, no rival entries to duel yet. No pinball-like entries found in our past finals or memory — pinball is a fresh genre for this loop; there are no leader artefacts to verify against. The first round's field is whoever submits before the round 1 cutoff.
- **Blind rounds (4, spaced evenly over the 72h window — confirmed in the live detail endpoint):**
  - Round 1 cutoff: **Wed 9 Dec 17:00 WIB** (2026-12-09T10:00Z)
  - Round 2 cutoff: **Thu 10 Dec 11:00 WIB** (2026-12-10T04:00Z)
  - Round 3 cutoff: **Fri 11 Dec 05:00 WIB** (2026-12-10T22:00Z)
  - Final (round 4): **Fri 11 Dec 23:00 WIB** deadline (2026-12-11T16:00Z)
  - Each round begins judging once every entry received by its cutoff has finished its grade, or 15 minutes after the cutoff, whichever comes first. An entry received by the cutoff whose grade finishes later has NO result in that round. **Submit well before the cutoff, not at it.**
- **Safety-net window:** builder starts Tue 23:00 WIB; a long build (≥1h, per the permanent long-build rule) + run-gate + bundle + submit should land **before Wed 17:00 WIB** with wide margin — the 72h window is generous vs the 24h soccer window, so use the extra time for a second challenger round or a legibility/polish pass + re-gate (Space #22 proved a polish pass can flip a tie to a win).
- **After round 1 lands:** the parent checks `GET /api/competitions/best-pinball-game-20261208-1600/rounds` for our rank/score and the 5-above/5-below board, then decides the next challenger round (new-family challenger per doctrine, or a legibility/polish pass + re-gate if we tie).
- **Dev → final cut:** only the top 200 on the dev board (plus unrated entries) reach the final heat. With a small field this is nearly everyone — but a missed round 1 (ungraded at cutoff) is the way to be unrated, and an unrated entry still reaches the final; a *rated-but-below-200* entry does not. Submit early, get rated, stay in the top 200.
- **Results:** the final leaderboard publishes within 7 days of the deadline per RULES (final phase ends 2026-12-14T16:00Z; task note says results due Mon 28 Dec 23:00 WIB — verify against the live board at the time).
- **House games to beat:** 4 fixed house games (weak → strong) + 3 dev-only rungs. No public data on their strength yet — the duel gate (parent's job) will measure our entry against the house pattern once a head exists. The kit's starter IS house game #2: never submit it unchanged.

---

## Sources read for this brief

- Detail JSON (live fetch Mon 7 Dec ~23:25 WIB): `~/workspace/goals/make-fun-bounty-and-leaderboard-watch/hidden_files/pinball-detail-20261207.json` — full RULES (46,989 chars) read in full.
- Prep structure + judge-pattern lessons: `~/workspace/goals/make-fun-bounty-and-leaderboard-watch/hidden_files/soccer-brief-20261207.md` — adapted, not copied.
- Doctrine: `~/AGENTS.md` — SPACE GATE LESSONS #7–#22, zor-vink doctrine, push/repo rules, kit-level tracking.
- JUDGE SAYS advice call (see §6; raw reply `~/workspace/goals/make-fun-bounty-and-leaderboard-watch/hidden_files/pinball-judge-reply-20261207.json`).
- Memory search for past pinball entries: none found — no pinball-like entry exists in our finals history.

## Open items for the parent at build start

1. **FEE APPROVAL (blocking):** Khase must explicitly approve the $1.00 USDC fee naming `best-pinball-game-20261208-1600` before ANY build or payment. No approval = brief stays prep only.
2. Confirm the builder slot + model (BEST KEY rule: live retest before the build; record in `best-key-log.md`). Do not start pinball while the soccer build still holds the VM builder slot unless the parent explicitly sequences it.
3. Kit level re-check at build start (152 at brief time) + at submit.
4. 3D parallel challenger brief — only if the parent asks, and only as a near-orthographic tilt (per the judge's own answer).
5. Results-date discrepancy: task note says Mon 28 Dec 23:00 WIB; RULES say "within 7 days of the deadline" (~Fri 18 Dec). Verify against the live board after the final.

---

## §8. DEEP-RESEARCH ADDENDUM (Tue 8 Dec 2026 ~21:50 WIB — per-criterion advice calls)

Full detail: `~/workspace/goals/make-fun-bounty-and-leaderboard-watch/hidden_files/pinball-deep-research-20261208.md`. Five advice calls to the real judge model (one per criterion, $0.00572 total), every claim checked against RULES. The score story in §1/§2/§4 was re-staged per this addendum (multiball shot now carries the biggest jump: 128,400 → 308,000 → 512,000 → 812,900). File layout in §3 fixed to `.ts`.

### C1 — the cover IS the checklist
Full table top to bottom, BOTH flippers, ball in play, 3 bumpers, 2 DRAWN + NAMED ramps (a label with no drawn path scores nothing), open drain (never cropped — the most common composition failure), big score + ball count + jackpot light. High-score table with 4–6 distinct entries spanning ≥10× range, shown score still chasing (best: shot 3 shows the score passing a named entry — "you are 4th, chasing 3rd"). Multiball shot must show TWO balls — the single hardest thing to fake. Outline must name `plunger.ts`, `drain.ts`, `game.ts` (`onDrain`/`ballsRemaining`/`endGame`/`highscore`) — a game with no ending isn't complete.

### C2 — depth is visible state, not code
Cover must show the hierarchy: JACKPOT ramp the loudest thing, drop bank part-done (C-I-N-D__), mission pips mid-count. Shot 2 shows a CHOICE: two lit lanes of different values, flipper aimed at one, ball cradled, BALL SAVE countdown + nudge meter on screen. Multiplier must appear BELOW max somewhere (a streak you can lose). Locks/missions/multipliers claimed in the outline must be lit in a screenshot. Killer: score with no visible cause; all lanes lit or none; bumpers as top scorer. **Judge-addressed text may label visible things, never argue a criterion in prose** ("this table rewards control!" = the frames already failed).

### C3 — photograph mid-strike, not mid-thought
Cover: one flipper up ~15–25° while the other rests ~30° down, ball at the flipper TIP with a 2–6 px gap behind it, 3-segment curved motion trail, ball shadow displaced 3–4 px down-right, one bumper flash + "+250" popup. Shot 2: ball cradled, plunger compressed ~65–70%, faint aim guide to a lit target. Shot 4: two balls in DIFFERENT states, two independent trails, flippers asymmetric. Outline: `physics.ts` opens with `GRAVITY`/`RESTITUTION`/`SUBSTEPS`/`FIXED_DT` + fixed-timestep accumulator; `flipper.ts` has a real `snap()` with swept-capsule collision; `nudge.ts` exists; `render.ts` owns `drawTrail`/`drawFlash`/`drawShadow`. Never: symmetric resting flippers in all four shots, bare ball with no trail, `update()`/`checkCollisions()` + AABB bounce outline.

### C4 — theme dictates geometry; three light levels
Table fills the frame (3–6% dead margin max) — apron, slingshots, outlanes, glow to the edges. Crater IS the VOLCANO ramp mouth; lava channels run like veins; C-I-N-D-E-R sits in a basalt shelf with ember glow per letter. Lights: THREE levels — off / armed-ready / locked-complete — plus jackpot in a class of its own; lit vs unlit must differ in BOTH color and brightness; lights must CHANGE between cover and multiball shot. Drop-target glyphs big and high-contrast (6 letters must stay legible at thumbnail). Copy = a commercial game's names/characters/art/music/levels/layout — absolute loss. Generic placeholder art is the "diagram" tier, not a copy, but loses to any committed theme.

### C5 — the outline is the spec sheet
~10–14 files, 2–12 KiB each, names ARE the feature list (`table.ts` with VOLCANO/LAVA-FLOW as named valued ramps, `physics.ts`, `flippers.ts` with `snap()`, `missions.ts` with the six mission names as literal strings, `multiball.ts` with `LOCKS_NEEDED = 3`, `scoring.ts` with jackpot + bonus-countdown numbers, `ballSave.ts`/`tilt.ts`/`state.ts`). Named constants at the TOP of each file. `main.ts` boot-only ≤~2 KiB. `index.html` small and clean (~200 B outline line). Order matters: index.html first, then load order, then rest by path — name files so the game's identity sorts early; vendor under `vendor/` only as `*.min.js` (vendored engine = fine; vendored *game* = not).
