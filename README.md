# Emberdeep

Emberdeep is a desktop dungeon exploration prototype. Follow the gold diamonds through eight rooms. The bat is animated. Combat, loot and saving are future work. The Sanctuary gate stays open for traversal testing.

![Entrance Hall](docs/preview.png)

## Run locally

Use Node 22.16 or compatible and pnpm 10.34.10.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm build
```

The static build is in `dist/`. Serve it over HTTP. The workflow helper has its own tests in `node --test scripts/workflow.test.mjs`.

Choose Teal scarf or Crimson hood with the mouse or arrow keys. Enter a name of up to 16 characters containing a letter or number. Both heroes start with the same stats. The choice lasts for the current run.

Move with WASD or arrows. Inspect a glowing landmark with E or Enter. Escape closes dialogue or toggles pause. Release and press movement keys again after a transition. The map highlights the current area.

## Inventory and supplies

Press I or click Inventory. Use the arrow keys and Enter, or click a potion and confirm. Escape cancels. The hero starts at full health and mana, so potion use stays disabled until the relevant stat drops. Healing restores up to 50 HP and mana restores up to 20 MP.

Walk right in Entrance Hall to trade with the merchant using E or Enter. Healing potions cost 20 gold and mana potions cost 25. Each stack holds nine. Purchases persist when you change rooms, and reloading starts a fresh run.

The merchant and item icons are original SVG artwork for this prototype.

## Gate A review

- From Entrance Hall, walk north to Echo Passage. Try both the west mine and east crypt. The central landmark blocks movement, so walk around it.
- In the crypt, head east to the cache and west to return. Both main routes connect north to Broken Bridge.
- On the bridge stay on the lit stone. Head north through Sanctuary to Ashen Throne. Reverse direction and check the spawn stays clear of the gate.
- Hold a movement key while opening and dismissing dialogue or pause. Movement must wait for a new press. Repeat after switching tabs.
- Review the hero silhouette against the stone, the warm exit markers, the minimap and the crystal prompt at 1280×720.

## Sprite pipeline

The project owner approved both heroes and the purple bat in `public/sprites/` for this public demo. All three 1024×1024 PNGs have four 256 px frames per row, facing south, west, east and north. Animation runs at eight frames per second. The hero anchor is (128, 240) and the bat anchor is (128, 128).

A clean checkout uses the published atlases. To preview replacements locally, put a transparent square 4×4 hero sheet, the 1254×1254 labeled second hero sheet and the 1774×887 bat reference in `assets/references/` as `hero.png`, `hero-2.png` and `bat.png`. Run `pnpm sprites` and restart Vite. Review `assets/references/local/sprites.png` on both backgrounds. Only copy approved individual atlases into `public/sprites/`. Keep source sheets and contact sheets private.

See the [roadmap](docs/implementation-plan.md) and [design](docs/requirements.md).

## Environmental pass

The camera tracks the hero at a fixed angle. Exit labels project from the 3D gates. The terrain uses a shared procedural stone texture and a single merged mesh per room. The water and lava use animated shader noise. Torch lights flicker, while the stationary directional light casts the architecture shadows. A soft edge blur and glow sprites provide depth cues. The hero and bat remain pixel sprites.

In the pause menu, enable **Low effects** to cap pixel density and disable dust, peripheral blur, bump mapping and directional shadows. This setting lasts until reload. It leaves input, collision, and room connections unchanged.
