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

