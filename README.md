# Emberdeep

## Run locally

Use Node 22.16 or compatible and pnpm 10.34.10.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm build
```

The static build is in `dist/`. Serve it over HTTP. The workflow helper has its own tests in `node --test scripts/workflow.test.mjs`.

## Sprite pipeline

The public build uses original hooded explorer and bat placeholders. Run `node scripts/placeholders.mjs` to regenerate the 32 px frames. Four columns loop at eight frames per second, with rows for south, west, east and north. The hero anchor sits two pixels above the bottom and the bat is centered.

For private development only, put compatible 1774×887 source sheets at `assets/references/hero.png` and `assets/references/bat.png`. Run `pnpm sprites` and restart Vite. The extractor uses the left hero and right bat regions and produces 256 px frames, anchored at (128, 240) and (128, 128). Inspect the contact sheet at `assets/references/local/sprites.png`. Keep these files outside public and Git. Only serve the private preview on loopback. Production builds always use the placeholders.

See the [roadmap](docs/implementation-plan.md) and [design](docs/requirements.md).


![Entrance Hall](docs/preview.png)

Walk in Entrance Hall with WASD or arrows. E or Enter inspects the waystone. Escape pauses. Room travel follows in #4.
