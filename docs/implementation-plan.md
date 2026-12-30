# Cavern prototype implementation plan

Work top to bottom. Each entry maps to the [requirements](requirements.md) ticket and sections. Values are proposed baselines. Keep tests with each change. Use the dependency list to see when work can start.

## Working one issue at a time

Adapted from [jamSessionManager at 322b8c4](https://github.com/emmanuelhidalgoGL/jamSessionManager/tree/322b8c4). Its reusable pattern is a shared brief and separate planning, review and QA evidence. Explorer traces consumers. Architect checks the proposed state changes. Devil’s Advocate challenges the diff. QA Tester reproduces outcomes. The main session owns edits. A changed brief or diff invalidates stale evidence.

Use the GitHub number with `$ticket N` for planning or `$autopilot N` for implementation through verification. Use `$challenge N` and `$regress N` separately as needed. Request `$ship-pr N --no-pr` for a local commit. Reserve `$batch` for explicit parallel work. See [AGENTS.md](../AGENTS.md). The helper requires Node and local Git. Use the GitHub connector or an authenticated gh for issue reads.

## A · Prove movement and readability

### [D01] Bootstrap the browser app and game state · [#1](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/1)

Gate A · T01 · Cavern JRPG requirements v0.1 §§2,10 (docs/requirements.md)

Depends on None

**Acceptance criteria**

- [ ] Set up React, TypeScript, pnpm, test and static build scripts. Separate domain, UI, scene and data.
- [ ] Define stable entity IDs, explicit game modes and guarded transitions. Start with 120 HP, 30 MP, 60 gold and 2 healing / 1 mana potion.
- [ ] Test a fresh run and reject overlapping transitions without mounting WebGL. Document clean install, dev, test and build.
### [D19] Prepare character sprites and establish the animation pipeline · [#19](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/19)

Gate A · T01/T08 · Requirements §§9–11

Depends on #1

Use only the blond swordsman from the first reference and purple cave bat from the second. Exclude the brown-haired character. Obtain the original images from the project owner if unavailable locally. Verify permitted use before publishing assets.

**Acceptance criteria**

- [ ] Extract transparent PNGs for the hero idle pose, four-direction walk and four-direction bat flight. Check each four-frame row for duplicate poses, background fringe and clipping.
- [ ] Document frame dimensions, direction order, timing, source and rights. Align hero feet and bat body center consistently across frames.
- [ ] Build a reusable React Three Fiber sprite player with nearest-neighbor filtering and delta-based timing. Keep animation independent of combat and movement rules.
- [ ] Test frame selection, looping, direction changes and idle reset. Preview both sprites against light and dark backgrounds and capture evidence of stable anchors.

**Integration**

#2 uses the idle hero for camera, lighting and scale. #3 connects directional walking. #5 uses the portrait and palette. #8 uses both sprites and the attack and cast reference poses. #9 uses the flying bat for encounter markers. #15 completes missing action, hurt and defeat frames and visual polish.

### [D02] Render the entrance and capture a visual reference · [#2](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/2)

Gate A · T01 · Cavern JRPG requirements v0.1 §§9–11 (docs/requirements.md)

Depends on #1, #19

**Acceptance criteria**

- [ ] Build R01 with React Three Fiber, a fixed angled camera, warm light and the idle blond hero from #19.
- [ ] Show loading, missing asset and renderer failure states with a recovery path.
- [ ] Capture a 1280×720 screenshot and review hero scale, ground contrast and exit visibility before expanding art.
### [D03] Implement movement, collision and input ownership · [#3](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/3)

Gate A · T02 · Cavern JRPG requirements v0.1 §§2,10 (docs/requirements.md)

Depends on #2

**Acceptance criteria**

- [ ] Use frame delta and refs for WASD/arrows. Normalize diagonals and block walls, props and edges.
- [ ] Show E/Enter prompts only in range. Pause with Escape. Clear held keys on blur and prevent dismissals from triggering another action.
- [ ] Compare straight and diagonal distances at two frame rates. Test collision and held keys across pause, dialogue and transition.
### [D04] Connect all eight cavern rooms · [#4](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/4)

Gate A · T02 · Cavern JRPG requirements v0.1 §§3 (docs/requirements.md)

Depends on #3

**Acceptance criteria**

- [ ] Build safe two-way exits for 01–02, 02–03, 02–04, 04–05, 03–06, 04–06, 06–07 and 07–08. Reserve the final gate for the boss issue.
- [ ] Give each room a distinct landmark. Prevent overlapping exits, immediate bounce and unsafe spawns.
- [ ] Walk both routes, backtrack and visit the cache. Check every reverse link and record Gate A movement and camera findings.
## B · Play through the Sanctuary

### [D05] Add HUD, dialogue and consumable inventory · [#5](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/5)

Gate B · T03 · Cavern JRPG requirements v0.1 §§2,4,11 (docs/requirements.md)

Depends on #4

**Acceptance criteria**

- [ ] Show objective, gold and numeric HP/MP. Teach controls in a skippable entrance introduction. I opens inventory outside combat.
- [ ] Share potion rules across modes. Restore 50 HP or 20 MP up to maximum. Cap stacks at nine. Explain full and empty states.
- [ ] Test cancellation, one deduction, partial restoration and unchanged maxima. Check keyboard focus, mouse and immediate HUD updates.
### [D06] Implement entrance merchant purchases · [#6](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/6)

Gate B · T03 · Cavern JRPG requirements v0.1 §§4 (docs/requirements.md)

Depends on #5

**Acceptance criteria**

- [ ] Explain both routes and checkpoint rollback. Display effects, quantities, gold and prices of 20 for healing and 25 for mana.
- [ ] Commit one confirmed purchase atomically. Keep unlimited stock and allow return visits.
- [ ] Test exact funds, insufficient funds, full stacks, cancelled and repeated confirmations using keyboard and mouse.
### [D07] Resolve deterministic one-on-one turns · [#7](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/7)

Gate B · T04 · Cavern JRPG requirements v0.1 §§5,6 (docs/requirements.md)

Depends on #5

**Acceptance criteria**

- [ ] Player acts first. Attack deals 18. Ember and Frost Shard deal 30 for 6 MP. Apply multipliers, floor and minimum one. Defend halves the next hit and expires even on Charge.
- [ ] Validate before spending. Item uses one turn. A surviving enemy responds once. Victory and defeat halt resolution.
- [ ] Unit test resistances, rounding, defend replacement, lethal hits, insufficient MP, invalid items and cancellation.
### [D08] Make a complete bat battle playable · [#8](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/8)

Gate B · T04 · Cavern JRPG requirements v0.1 §§2,5,11 (docs/requirements.md)

Depends on #6, #7

**Acceptance criteria**

- [ ] Connect a test bat to attack, spell, defend and item menus. Show both health totals, MP, disabled reasons, messages and feedback.
- [ ] Suspend movement and lock repeated input while resolving. On victory return safely. Expose defeat and title flow for checkpoint integration.
- [ ] Exercise mouse and keyboard, held Enter, rapid clicks and submenu cancellation. Two attacks kill a 36 HP bat with only one 8 HP response.
### [D09] Populate encounters and award gold once · [#9](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/9)

Gate B · T05 · Cavern JRPG requirements v0.1 §§3,6 (docs/requirements.md)

Depends on #8

**Acceptance criteria**

- [ ] Configure bat, undead, ghost and lesser demon stats from §6. Roll R03 bat/undead and R04 undead/ghost equally once per run. Inject assignments for tests.
- [ ] Place visible markers in R02–R06 with all fixed enemies from §6. Clear and pay each node atomically. Restore a safe position.
- [ ] Verify four mandatory battles on either direct path, seven total across all areas, stable revisits, elemental weaknesses and no farming.
### [D10] Guard the optional cache and grant its contents once · [#10](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/10)

Gate B · T05 · Cavern JRPG requirements v0.1 §§3,4 (docs/requirements.md)

Depends on #9

**Acceptance criteria**

- [ ] Keep R05 optional. Require the guarding ghost to be cleared before opening the chest.
- [ ] Grant 30 gold and one mana potion together. If full, explain why and keep the chest available.
- [ ] Test locked, full, free-one-slot, double interaction and room revisit cases. Verify bypassing the detour leaves both routes playable.
### [D11] Create complete in-memory checkpoints and retry · [#11](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/11)

Gate B · T06 · Cavern JRPG requirements v0.1 §§8 (docs/requirements.md)

Depends on #10

**Acceptance criteria**

- [ ] Start with an R01 snapshot. Rest & Save at R01/R07 restores HP and MP only. Explain unsaved progress.
- [ ] Capture version, safe spawn, stats, economy, assignments, cleared nodes, chests, rooms, Sanctuary and boss/completion flags. Block snapshots during resolution.
- [ ] After purchases, loot and defeat, Retry restores the entire previous snapshot without aliasing or duplication. Return to Title remains available.
### [D12] Persist one save slot and recover from failures · [#12](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/12)

Gate B · T06 · Cavern JRPG requirements v0.1 §§8,10 (docs/requirements.md)

Depends on #11

**Acceptance criteria**

- [ ] Add a replaceable localStorage adapter, schema validation, Continue and confirmed New Game replacement.
- [ ] Recover in memory with a visible warning on storage errors. Explain incompatible or corrupt data and offer a fresh run.
- [ ] Test reload, denied reads, failed writes, bad IDs, old versions, cancelled overwrite and clean second run. Demonstrate Gate B through Sanctuary.
## C · Finish and validate the demo

### [D13] Gate and balance the Cinder Warden encounter · [#13](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/13)

Gate C · T07 · Cavern JRPG requirements v0.1 §§7 (docs/requirements.md)

Depends on #12

**Acceptance criteria**

- [ ] Require a Sanctuary save and warning confirmation. Support cancellation, skippable intro and arena lock during combat.
- [ ] Use 240 HP, half fire and 1.5× ice. Cycle Strike, Charge, Heavy with a full warning turn. At ≤120 HP switch once from 14/40 to 18/52 without resetting the cycle.
- [ ] Test threshold crossings and defeat/retry. Frost twice, Defend, Frost twice, Defend, Frost, Attack wins with 24 HP and 0 MP without items.
### [D14] Finish the demo and restore completed runs · [#14](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/14)

Gate C · T07 · Cavern JRPG requirements v0.1 §§7,8 (docs/requirements.md)

Depends on #13

**Acceptance criteria**

- [ ] Stop combat at lethal damage and show victory, routes visited, cleared encounters and treasure status.
- [ ] Save completion once. Continue opens results. Support title return and confirmed Play Again.
- [ ] Test reload after victory, cancelled replay and a clean replay with fresh assignments and flags.
### [D15] Finish cavern art, sprites and visual accessibility · [#15](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/15)

Gate C · T08 · Cavern JRPG requirements v0.1 §§9,11 (docs/requirements.md)

Depends on #14

**Acceptance criteria**

- [ ] Replace placeholders with the modular cavern kit, four-direction hero, merchant, four enemies, oversized boss, icons and readable font. Document origin and usage rights.
- [ ] Show attack, damage, defeat, charge and phase cues. Differentiate warm entrance, cold crypt and furnace. Avoid rapid flashing.
- [ ] Review exits, focus, prompts and non-color cues at 720p. Compare low effects and shake off with default gameplay.
### [D16] Add audio cues and volume controls · [#16](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/16)

Gate C · T08 · Cavern JRPG requirements v0.1 §§9,11 (docs/requirements.md)

Depends on #14

**Acceptance criteria**

- [ ] Start audio after interaction. Cover cavern, regular battle, boss and victory plus menu, purchase, hit, spell, item, defeat and save feedback.
- [ ] Provide separate music and effects levels and mute. Record asset sources and permissions.
- [ ] Check transitions, retry and replay for duplicate tracks. Verify mute and continued play on failed audio loads.
### [D17] Run browser regression and measure performance · [#17](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/17)

Gate C · T09 · Cavern JRPG requirements v0.1 §§11,13 (docs/requirements.md)

Depends on #15, #16

**Acceptance criteria**

- [ ] Exercise New Game, buy, rest, battle, Sanctuary, loss, retry, win, reload and replay on Chrome and Firefox at 1280×720 or larger.
- [ ] Cover both routes, cache taken/skipped, both paths together, keyboard-only and mouse. Prove no purchases or grinding are required.
- [ ] Record OS, CPU/GPU, browser versions and viewport. Measure two minutes of exploration against 60 FPS target and no sustained drops below 30. Document regressions and retest fixes.
### [D18] Playtest balance and verify the hosted build · [#18](https://github.com/emmanuelhidalgoGL/dungeonRPG_DEMO/issues/18)

Gate C · T09 · Cavern JRPG requirements v0.1 §§1,11,13 (docs/requirements.md)

Depends on #17

**Acceptance criteria**

- [ ] Observe at least three first-time players without coaching. Record objective comprehension, charge recognition, durations and failure points.
- [ ] Tune against the proposed 10–20 minutes using evidence. Rerun affected tests including the no-item boss fixture.
- [ ] With hosting authorization, deploy the static build. Record URL, revision and deployed-origin New Game, checkpoint reload and completion results for Gate C.
