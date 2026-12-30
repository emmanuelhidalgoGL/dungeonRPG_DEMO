# Cavern JRPG Prototype - Requirements Plan

**Working title:** Emberdeep (placeholder)
**Version:** 0.1 - proposed design, ready for refinement and ticket creation
**Project type:** Single-player, browser-first, HD-2D-inspired JRPG demo

This plan translates the cavern concept into a bounded playable prototype. The cavern, entrance merchant, healing and mana items, branching routes, supernatural enemies, and large demon boss come from the concept. Specific room names, numbers, combat rules, balancing values, and implementation choices below are proposals, not previously approved decisions. All balancing values require playtesting.

## 1. Goal and success criteria

Create a complete 10-20-minute experience in which the player prepares at an entrance shop, explores a cavern, fights enemies, chooses a route, discovers optional treasure, and defeats a large original fire-demon boss.

The prototype should answer three questions:

1. Does moving a pixel-art character through the 3D cavern feel readable and enjoyable?
2. Do turn-based battles and limited consumables create understandable decisions?
3. Does the boss provide a satisfying conclusion without requiring grinding?

### Scope contract

| Included | Deliberately excluded |
| --- | --- |
| One playable sword-and-magic hero | Party management and character creation |
| One fixed cavern with eight areas | Procedural dungeon generation and an overworld |
| Two alternative routes and one optional treasure branch | Large quest chains and complex puzzles |
| Four regular enemy archetypes and one boss | Summons, extra boss minions, and large encounter groups |
| One enemy per battle | Multi-target and area-of-effect targeting |
| Attack, two spells, defend, and item actions | Active-time combat, flee, status ailments, misses, and critical hits |
| Two consumables and one merchant | Crafting, selling, equipment progression, and skill trees |
| Local checkpoints and a completion screen | Accounts, backend services, multiplayer, and cloud saves |
| Keyboard movement and keyboard/mouse menus | Mobile controls, gamepad support, and console publishing |

**Core loop:** Prepare -> explore -> encounter -> battle -> collect rewards -> manage resources -> reach checkpoint -> fight boss -> complete demo.

## 2. Player and controls

The hero is a spellblade: a basic sword attack and two elemental spells, all available from the beginning. Stats do not increase during the demo. Exploration rewards are supplies and gold rather than experience levels.

### Proposed initial state

| Property | Starting value |
| --- | --- |
| Health | 120 / 120 HP |
| Mana | 30 / 30 MP |
| Gold | 60 |
| Healing potions | 2 |
| Mana potions | 1 |
| Consumable stack limit | 9 of each item |
| Known spells | Ember and Frost Shard |

**Mana potions restore spent MP. They do not raise maximum mana or spell damage.**

Movement uses WASD or arrow keys. E or Enter interacts. I opens inventory outside combat. Escape closes the current menu or pauses exploration. Battle and shop commands work with both keyboard selection and mouse clicks.

Requirements:

- Movement is limited to the cavern floor; walls, props, edges, and blocked passages have collision.
- Normalize diagonal movement so it is not faster than straight movement.
- Use a fixed-angle camera; free rotation and jumping are excluded.
- Moving into an exit loads the connected room and a safe spawn point.
- Dialogue, shops, battle, and pause screens suspend exploration input.
- The same keypress cannot both dismiss dialogue and accidentally trigger the next interaction.
- Returning from a menu or battle must not leave movement keys stuck.
- Display an interaction prompt only when the hero can actually use the nearby object.

## 3. Cavern layout

```text
[R01 Entrance Hall: merchant + rest/save]
                     |
[R02 Echo Passage: first bat encounter + fork]
             /                         \
[R03 Abandoned Mine]          [R04 Forgotten Crypt] -- [R05 Hidden Cache]
  bats / undead                 undead / ghosts         guarded treasure
             \                         /
               [R06 Broken Bridge]
                   lesser demon
                         |
                 [R07 Sanctuary]
                  rest/save + warning
                         |
                 [R08 Ashen Throne]
                    demon boss
```

All links are traversable in both directions until a battle starts. Neither main route requires a key, optional treasure, nor the completion of the other route. Exploration resumes after ordinary battles. The boss arena locks only for the boss battle.

| Area | Required content | Purpose |
| --- | --- | --- |
| R01 Entrance Hall | Merchant, rest/save point, short introduction, dungeon exit | Preparation and safe tutorial area; no enemies |
| R02 Echo Passage | One bat encounter, movement/interaction prompts, visible fork | Teach the first battle before branching |
| R03 Abandoned Mine | Two encounter nodes, warm lanterns, broken mining props | More straightforward route with bats and undead |
| R04 Forgotten Crypt | Two encounter nodes, cold lighting, tombs | Alternative route that introduces ghost resistances |
| R05 Hidden Cache | One ghost encounter guarding a one-time chest | Optional risk/reward detour accessible from the crypt |
| R06 Broken Bridge | One lesser-demon encounter, lava visible below | Merge the routes and preview the boss's elemental weakness |
| R07 Sanctuary | Full recovery, checkpoint, boss warning, confirmation prompt | Safe preparation and retry point |
| R08 Ashen Throne | Boss introduction, encounter, victory sequence | End the demo |

There are **eight areas total**. A direct run uses either R03 or R04 and includes four normal battles plus the boss. Exploring both routes and the cache permits up to seven normal battles plus the boss. Cleared encounter nodes do not respawn during that run.

The cache chest grants one mana potion and 30 gold once. If the potion stack is full, disable the claim with a clear explanation until space is available; do not discard the reward or award the gold repeatedly.

## 4. Merchant, consumables, and inventory

The merchant is safe to approach and remains available when the player returns to the entrance. Dialogue explains the dungeon goal and that both main routes lead deeper into the cavern.

| Item | Effect | Price |
| --- | --- | --- |
| Healing Potion | Restore 50 HP, capped at maximum HP | 20 gold |
| Mana Potion | Restore 20 MP, capped at maximum MP | 25 gold |

Shop requirements:

- Display item name, effect, price, owned quantity, and the player's current gold.
- Sell one unit per confirmed purchase; stock is unlimited but player funds and stack limits apply.
- Reject a purchase when funds are insufficient or the item stack is full.
- A successful purchase updates gold and inventory together, exactly once.
- Closing the shop or cancelling a confirmation changes nothing.
- Buying and selling equipment are out of scope; selling items is also excluded.

Inventory requirements:

- Items can be used during exploration and on the player's turn in battle.
- Exploration pauses while the inventory is open.
- A successful item use consumes one item; using an item during battle also consumes that turn.
- Disable healing at full HP and mana restoration at full MP. Explain the reason rather than consuming the item.
- HP and MP are clamped to their valid ranges. Counts and gold cannot become negative.
- Taking damage and casting spells update the HUD immediately.

Progress since the last rest/save point is not persisted automatically by purchases or ordinary item use. Make this checkpoint model clear in the interface.

## 5. Combat rules

### Battle flow

```text
Encounter begins
    -> player chooses an action
    -> validate and resolve action
    -> check enemy defeat
    -> surviving enemy resolves its action
    -> check player defeat
    -> next player turn
```

The player acts first in every battle. The game waits indefinitely for a choice; there is no countdown or active-time meter. One confirmed action is processed at a time.

| Action | Proposed effect | Resource cost |
| --- | --- | --- |
| Attack | 18 physical damage before resistance | None |
| Ember | 30 fire damage before resistance | 6 MP |
| Frost Shard | 30 ice damage before resistance | 6 MP |
| Defend | Halve damage from the next enemy action | The player's turn |
| Item | Apply one selected consumable | One item and the player's turn |

An action at insufficient MP or zero inventory is unavailable and consumes neither resources nor the turn. Opening a submenu and cancelling it does not spend a turn. MP is deducted exactly once when a spell is committed, not when its menu is opened.

Damage is deterministic in version one: no accuracy rolls, critical hits, or random damage ranges. Apply the configured damage multiplier, round down, and clamp damaging actions to at least one damage. Apply defend after the elemental multiplier. Defend expires after the next enemy action, including a charge action; a new Defend replaces rather than stacks with an existing one.

Battle presentation must show current/max HP and MP, enemy HP, command availability, damage or healing feedback, and short action messages. If the player's action defeats the enemy, that enemy does not attack afterward.

On normal victory, grant gold exactly once, mark the encounter cleared, and return the hero to a safe exploration position. On defeat, offer Retry Checkpoint and Return to Title. There is no escape command in this prototype; optional encounter nodes must be visible and avoidable before contact.

## 6. Enemies and controlled randomization

Undead and zombies are represented by a single **Shambling Undead** archetype for this demo. A separate skeleton enemy is not required.

### Proposed balance data

| Enemy | HP | Normal damage | Gold reward | Distinct behavior |
| --- | --- | --- | --- | --- |
| Cave Bat | 36 | 8 | 8 | Simple introductory physical attack |
| Shambling Undead | 72 | 12 | 12 | Takes 1.5x fire damage |
| Restless Ghost | 54 | 10 | 15 | Takes 0.5x physical and 1.5x magic damage |
| Lesser Demon | 90 | 14 | 20 | Takes 0.5x fire and 1.5x ice damage |

These are starting values, not validated final difficulty. Unspecified damage multipliers are 1.0. No regular enemy is completely immune to physical attacks, so running out of mana does not mechanically block progression.

### Encounter placement

Use visible, stationary encounter markers with idle animation rather than invisible battles every few walking steps. No enemy chasing or pathfinding is required.

- R02: one fixed bat.
- R03: one node chosen equally between bat and undead, followed by one fixed undead.
- R04: one node chosen equally between undead and ghost, followed by one fixed ghost.
- R05: one fixed ghost guarding the cache.
- R06: one fixed lesser demon.

Roll randomized assignments once at New Game and store the resulting encounter assignment map in checkpoint data. Re-entering a room or reloading a checkpoint must not reroll enemy types. Tests must be able to inject a fixed seed or explicit assignment map.

Main-route nodes must be placed so the intended sequence of four normal battles cannot accidentally be skipped. R05 is the optional detour. Defeated nodes remain cleared in the current run, preventing reward farming by walking back and forth.

## 7. Boss: The Cinder Warden

The boss is an original enormous demon made of scorched stone, furnace-like armor, and glowing cracks, using a heavy volcanic hammer. The intended inspiration is the scale, heat, and menace of a legendary cavern demon, not the exact character, name, weapon, silhouette, dialogue, music, or assets of an existing franchise.

### Encounter design

- One enemy only; no summoned minions or separate targetable limbs.
- A brief skippable introduction emphasizes the size difference.
- The boss entrance is usable only after the Sanctuary checkpoint has been established.
- Display a clear warning and let the player cancel entry.
- Entering starts combat; the player cannot walk out mid-battle.
- Boss HP is visible. At 50% HP or less, phase two begins once.
- Crossing the threshold changes the presentation and damage values but does not grant an extra attack or restart the action cycle.

### Proposed baseline

| Property | Value |
| --- | --- |
| HP | 240 |
| Physical damage multiplier | 1.0 |
| Fire damage multiplier | 0.5 |
| Ice damage multiplier | 1.5 |
| Phase-one normal attack | 14 damage |
| Phase-one heavy attack | 40 damage |
| Phase-two normal attack | 18 damage |
| Phase-two heavy attack | 52 damage |

The repeating enemy action cycle is **Strike -> Charge -> Heavy Attack**. Charge deals no damage and announces: "The Cinder Warden raises its hammer. A crushing blow is coming." The player gets a complete turn between that warning and the heavy attack. This is the opportunity to Defend.

Phase two keeps the learned sequence but increases intensity and damage. Do not introduce an unannounced lethal attack. The boss must be beatable from the fully restored Sanctuary state with the starter abilities and no optional loot or purchased items; verify this with deterministic tests and playtesting.

With the proposed numbers, the sequence Frost Shard, Frost Shard, Defend, Frost Shard, Frost Shard, Defend, Frost Shard, Attack is a baseline no-consumable winning test. The hero should finish with 24 HP and 0 MP. This is a test fixture, not a recommended player-facing tutorial solution.

At zero boss HP, stop further enemy actions, play the defeat sequence, and display Demo Complete. Include the main route(s) visited, cleared encounters, and treasure status. Offer Play Again and Return to Title; replay requires confirmation before replacing the existing run.

## 8. Checkpoints and persistence

Use one local save slot. The entrance and Sanctuary each contain a **Rest & Save** interaction that fully restores HP/MP and creates a snapshot. Resting does not replenish consumables, reset chests, restore spent gold, or respawn enemies.

New Game creates an initial entrance checkpoint. Continue restores the latest checkpoint. Defeat and browser reload both restore that same complete snapshot; progress since the latest checkpoint is lost together. Never restore old inventory while retaining newer treasure or victory flags.

A checkpoint includes:

- Save schema version and completion status.
- Room and safe spawn identifier.
- Current/max HP and MP, gold, and item counts.
- Assigned enemy type for every encounter node.
- Cleared encounter IDs, opened chest IDs, and visited rooms.
- Boss progression state and whether the Sanctuary checkpoint has been established.

Do not save during combat, animations, purchases in progress, or room transitions. At final victory, save a completed-run state so Continue opens the completion screen rather than an inconsistent partially defeated boss.

Keep the latest checkpoint in memory as well as attempting browser persistence. On unavailable storage, continue in memory and display that progress cannot survive a reload. On corrupt or incompatible saved data, explain the problem and offer New Game; do not crash or silently claim the save was restored. New Game must confirm overwriting an existing save.

## 9. Presentation and assets

### Minimum visual target

Use pixel-art character sprites on simple 3D cavern geometry with a fixed angled camera. Match sprite resolution and scale across the hero, merchant, enemies, and props. Readability takes precedence over blur, bloom, particles, or darkness.

Contrast the safe entrance's warm light with the crypt's cold colors and the boss room's orange furnace glow. Keep the ground, exits, interactable objects, and encounter markers readable throughout.

### Asset budget

- One hero with idle and four-direction walking frames; basic attack/cast/hurt cues can initially use pose changes and simple effects.
- One merchant portrait or sprite.
- Four regular enemy sprite sets with idle, attack, hurt, and defeat cues.
- One oversized boss sprite set with charge and phase-change cues.
- One modular cavern kit: floors, walls, rocks, columns, bridge, tombs, chest, merchant props, and shrine.
- Two item icons, two spell icons, and a consistent UI font.
- Cavern ambience, normal battle music, boss music, and a victory cue.
- Short sounds for menu selection, purchase, impact, spell, item, defeat, and save.

Use placeholders during functional development. Record the source and permitted use of external assets. Do not use copied franchise sprites, soundtracks, or models as final assets. Bespoke character customization, elaborate cinematics, and full voice acting are excluded.

## 10. Technical approach

### Proposed architecture

```text
React UI
  Title, HUD, dialogue, shop, inventory, battle commands, pause, results

React Three Fiber + Three.js
  Scene, sprite planes, camera, lighting, movement presentation, visual effects

Pure TypeScript game domain
  Combat, items, purchases, encounters, checkpoints, progression

Data files
  Rooms, exits, colliders, enemies, items, spells, dialogue, boss patterns
```

React Three Fiber is a React renderer for Three.js, so it fits the proposed React scene layer [1]. Use the frame loop and refs/object transforms for continuous movement; avoid React state updates every frame, and scale movement using frame delta [2]. React-visible state should represent meaningful changes such as HP, current room, menu state, and battle turns.

Use one authoritative game state, not independent copies of gold or inventory inside multiple UI components. Model major states explicitly: title, exploration, dialogue, shop, battle, paused, game over, and complete. Battle phases include player input, resolving, victory, and defeat. Add loading/transition guards so only one encounter or room transition can start at a time.

Keep damage calculations, inventory operations, purchases, encounter selection, and save validation testable without loading the 3D renderer. Scene components consume domain results rather than containing the game rules. Define static collision volumes; a general-purpose physics engine is not required for the proposed movement scope.

For this small save, browser localStorage is a candidate persistence adapter: it stores origin-specific data across browser sessions [3]. Handle access and write failures, and explain that private browsing or cleared site data can remove the save [3][4]. Keep the adapter replaceable rather than embedding storage calls inside combat logic.

No backend, authentication, database service, or server-side rendering is required by this scope. Package a static browser build. Use mutually compatible dependency versions selected at implementation time; this plan intentionally does not pin versions.

## 11. Quality requirements

### Performance and compatibility

The initial supported target is desktop Chrome and Firefox, keyboard/mouse, at 1280x720 or greater. Record the actual browser versions, operating system, CPU/GPU, and viewport used for testing. Target 60 FPS during ordinary exploration on the recorded reference laptop, with no sustained drops below 30 FPS in a documented two-minute route. These are acceptance targets to measure, not promised performance on every device.

Provide a low-effects option that reduces particles and expensive lighting/post-processing. Show a readable fallback when the renderer cannot initialize. Loading and asset failure states must not leave a blank screen or trap input.

### Usability and accessibility

All menus must be keyboard-operable with visible focus. Show numerical HP/MP values and text/icon cues rather than relying on color alone. Keep dialogue legible at the minimum supported viewport. Allow music/effects volume adjustment and mute. Allow screen shake to be disabled; avoid rapid flashing. Teach the basic controls in the opening hall and allow dialogue/intro skipping.

### Test coverage

Automated checks must cover insufficient funds, item caps, healing caps, insufficient MP, resource deductions, damage multipliers, defend timing, threshold transitions, duplicate input, one-time rewards, encounter persistence, checkpoint restoration, and corrupt/unavailable saves. Include the baseline boss winning sequence described above.

The browser smoke path is New Game -> buy item -> Rest & Save -> explore -> battle -> reach Sanctuary -> lose/retry -> defeat boss -> completion -> reload. Test both branches, both optional-content choices, keyboard-only menus, and a second new run.

## 12. Implementation tickets

Each ticket below can become a GitHub issue. Dependencies refer to these ticket IDs. Tests for a feature belong in its ticket rather than being postponed entirely to the final integration ticket.

### T01 - Foundation and one-room visual prototype

**Description:** Establish the application, domain types, explicit game modes, and one readable HD-2D-inspired room.

**Dependencies:** None.

**Acceptance criteria:**

- [ ] The browser loads a React/TypeScript application with a 3D cavern floor and a pixel-art placeholder hero.
- [ ] The angled camera, sprite scale, and lighting form an approved prototype reference screenshot.
- [ ] Player, item, spell, enemy, encounter, room, and checkpoint data structures are defined with stable IDs.
- [ ] The game domain can be tested without mounting the renderer.
- [ ] Loading and renderer-initialization failure states are visible.

### T02 - Exploration and the eight-area cavern

**Description:** Implement movement, collision, exits, interaction prompts, and the fixed branching map.

**Dependencies:** T01.

**Acceptance criteria:**

- [ ] All eight areas exist as navigable placeholder scenes with the documented connections.
- [ ] Both main routes reach the Sanctuary without requiring the other route or the cache.
- [ ] Movement cannot cross walls or room edges and is consistent when moving diagonally.
- [ ] Exit spawns are safe and do not immediately trigger a reverse transition.
- [ ] Menus, pause, and transitions correctly suspend movement.

### T03 - HUD, inventory, dialogue, and merchant

**Description:** Implement the entrance preparation experience and shared consumable rules.

**Dependencies:** T01, T02.

**Acceptance criteria:**

- [ ] The HUD shows HP, MP, gold, and the current objective.
- [ ] The merchant sells the two defined items at the configured prices.
- [ ] Invalid or cancelled purchases leave gold and inventory unchanged.
- [ ] Consumables restore only the allowed resource amount and respect stack/resource limits.
- [ ] Dialogue, shop, and inventory are operable by keyboard and mouse.

### T04 - Turn-based combat engine and battle interface

**Description:** Implement one-on-one battles and all four action categories with one test enemy.

**Dependencies:** T01, T03.

**Acceptance criteria:**

- [ ] Attack, Ember, Frost Shard, Defend, and Item resolve according to the defined rules.
- [ ] The player acts first, and each confirmed action produces at most one enemy response.
- [ ] Insufficient resources and cancelled menus never consume a turn or resource.
- [ ] Double-clicks and repeated keypresses cannot queue duplicate actions during resolution.
- [ ] Victory and defeat stop the normal turn loop, and numerical results are covered by unit tests.

### T05 - Enemy roster, encounters, treasure, and rewards

**Description:** Populate the cavern with the four enemy archetypes and bounded random encounter assignments.

**Dependencies:** T02, T04.

**Acceptance criteria:**

- [ ] All four enemies use their configured damage and resistance rules.
- [ ] Encounter assignments are generated once per run and stay stable on room revisit.
- [ ] A main-route run includes four normal battles before the boss.
- [ ] A defeated node and a claimed chest cannot grant duplicate rewards.
- [ ] Returning from combat restores a valid exploration position without retriggering the cleared node.

### T06 - Checkpoints, save/load, and defeat recovery

**Description:** Implement the single-slot checkpoint model and safe retry behavior.

**Dependencies:** T03, T05.

**Acceptance criteria:**

- [ ] Rest & Save restores HP/MP and stores a complete snapshot at both safe areas.
- [ ] Reload and Retry restore inventory, gold, assignments, and world progress consistently.
- [ ] Progress since the checkpoint is rolled back as a whole; no item/gold duplication is possible.
- [ ] Corrupt, incompatible, or unavailable storage has an explained non-crashing outcome.
- [ ] New Game confirms save replacement and resets every run-specific flag.

### T07 - Cinder Warden boss and demo ending

**Description:** Add the original boss, its two phases, telegraphed attack cycle, and completion flow.

**Dependencies:** T04, T05, T06.

**Acceptance criteria:**

- [ ] Boss entry requires an established Sanctuary checkpoint and player confirmation.
- [ ] The charge warning leaves a full player turn before the heavy attack.
- [ ] Phase two triggers once without creating an extra attack or resetting the cycle.
- [ ] The baseline no-consumable test wins from full Sanctuary stats.
- [ ] Boss defeat saves a coherent completed state and offers confirmed replay or title return.

### T08 - Art, audio, and presentation pass

**Description:** Replace placeholders with a coherent small asset set and readable effects.

**Dependencies:** T02, T04, T07. An early visual reference is already part of T01.

**Acceptance criteria:**

- [ ] The hero, merchant, four enemies, and boss have the required visual feedback.
- [ ] Safe areas, routes, interactables, and encounter markers remain readable under the final lighting.
- [ ] Audio starts through the game's user interaction flow and respects mute/volume settings.
- [ ] Low-effects and no-screen-shake options work without changing gameplay.
- [ ] External asset origins and permitted use are recorded.

### T09 - Balance, regression tests, and browser release

**Description:** Validate the complete short demo and package the static browser build.

**Dependencies:** T01-T08.

**Acceptance criteria:**

- [ ] Both routes, the optional cache, checkpoint retries, reloads, and completion pass the smoke test.
- [ ] The entire demo is completable without grinding, optional treasure, or purchased items.
- [ ] At least three unfamiliar playtesters can identify the objective and understand the boss charge warning without developer coaching.
- [ ] Session lengths and failure points are recorded; adjust the proposed 10-20-minute target using evidence rather than padding traversal.
- [ ] Performance is measured on the documented reference machine and supported browsers.
- [ ] The hosted static build loads, starts a new run, and restores a save on its deployed origin.

## 13. Delivery gates

**Gate A - Visual and movement proof:** T01-T02. One hero can traverse the fixed cavern with readable camera and collision. Decide whether the visual approach is suitable before expanding assets.

**Gate B - Playable core:** T03-T06. The merchant, exploration, normal encounters, resource management, and checkpoints work with placeholders.

**Gate C - Complete prototype:** T07-T09. The boss, ending, coherent presentation, recovery paths, measured performance, and hosted build are ready for outside playtesting.

These are delivery milestones, not calendar estimates.

## 14. Main risks and guardrails

| Risk | Guardrail |
| --- | --- |
| Art production becomes larger than the game | Limit the roster, reuse a cavern kit, validate one room early, and retain placeholders until mechanics work |
| Random battles become repetitive or block progress | Fixed encounter nodes, no respawning, constrained pools, no mandatory grinding |
| Players enter the boss without usable resources | Full HP/MP checkpoint, no-consumable baseline victory, and exact-state retries |
| Visual effects obscure navigation or hurt performance | Readability first, a fixed camera, measured reference hardware, and a low-effects setting |
| UI and game logic disagree | One authoritative domain state and tests for purchases, action resolution, and state transitions |
| Saves duplicate loot or restore an impossible world | Full-snapshot rollback, stable entity IDs, schema validation, and atomic reward resolution |

## Technical references

These references support implementation facts only. The game's rooms, mechanics, values, milestones, and acceptance criteria are original proposals.

[1] React Three Fiber: Introduction. https://r3f.docs.pmnd.rs/getting-started/introduction

[2] React Three Fiber: Performance pitfalls. https://r3f.docs.pmnd.rs/advanced/pitfalls

[3] MDN: Window.localStorage. https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage

[4] MDN: Using the Web Storage API. https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API/Using_the_Web_Storage_API
