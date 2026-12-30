# Emberdeep

Milestone A is a desktop exploration prototype. Follow the gold diamonds through eight rooms. The bat is animated. Combat, purchases, loot and saving are future work. The Sanctuary gate stays open for traversal testing.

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

Move with WASD or arrows. Inspect a glowing landmark with E or Enter. Escape closes dialogue or toggles pause. Release and press movement keys again after a transition. The map highlights the current area.

## Gate A review

- From Entrance Hall, walk north to Echo Passage. Try both the west mine and east crypt. The central landmark blocks movement, so walk around it.
- In the crypt, head east to the cache and west to return. Both main routes connect north to Broken Bridge.
- On the bridge stay on the lit stone. Head north through Sanctuary to Ashen Throne. Reverse direction and check the spawn stays clear of the gate.
- Hold a movement key while opening and dismissing dialogue or pause. Movement must wait for a new press. Repeat after switching tabs.
- Review the hero silhouette against the stone, the warm exit markers, the minimap and the crystal prompt at 1280×720.

## Sprite pipeline

The public build uses original hooded explorer and bat placeholders. Run `node scripts/placeholders.mjs` to regenerate the 32 px frames. Four columns loop at eight frames per second, with rows for south, west, east and north. The hero anchor sits two pixels above the bottom and the bat is centered.

For private development only, put compatible 1774×887 source sheets at `assets/references/hero.png` and `assets/references/bat.png`. Run `pnpm sprites` and restart Vite. The extractor uses the left hero and right bat regions and produces 256 px frames, anchored at (128, 240) and (128, 128). Inspect the contact sheet at `assets/references/local/sprites.png`. Keep these files outside public and Git. Only serve the private preview on loopback. Production builds always use the placeholders.

See the [roadmap](docs/implementation-plan.md) and [design](docs/requirements.md).

## Environmental pass

The camera tracks the hero at a fixed angle. Exit labels project from the 3D gates. The terrain uses a shared procedural stone texture and a single merged mesh per room. The water and lava use animated shader noise. Torch lights flicker, while the stationary directional light casts the architecture shadows. A soft edge blur and glow sprites provide depth cues. The hero and bat remain pixel sprites.

In the pause menu, enable **Low effects** to cap pixel density and disable dust, peripheral blur, bump mapping and directional shadows. This setting lasts until reload. It leaves input, collision, and room connections unchanged.
