import { PNG } from "pngjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const size = 256;
fs.mkdirSync("assets/references/local", { recursive: true });
for (const kind of ["hero", "bat"]) {
  const hero = kind === "hero";
  const { width, height, data } = PNG.sync.read(
    fs.readFileSync("assets/references/" + kind + ".png"),
  );
  assert(
    width === 1774 && height === 887,
    "Expected the original 1774 by 887 reference",
  );
  const sheet = new PNG({ width: size * 4, height: size * 4 });
  const xs = hero ? [45, 275, 515, 752, 995] : [908, 1118, 1347, 1540, 1774];
  const ys = hero ? [0, 234, 440, 656, 887] : [0, 231, 443, 659, 887];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 4; c++) {
      const points = [];
      for (let y = ys[r]; y < ys[r + 1]; y++)
        for (let x = xs[c]; x < xs[c + 1]; x++) {
          const i = (x + y * width) * 4;
          if (data[i + 3] > 210) points.push({ x, y, i });
        }
      const xx = points.map((p) => p.x),
        yy = points.map((p) => p.y);
      const cx = Math.round((Math.min(...xx) + Math.max(...xx)) / 2);
      const cy = hero
        ? Math.max(...yy) - 111
        : Math.round((Math.min(...yy) + Math.max(...yy)) / 2);
      for (const { x, y, i } of points) {
        const u = x - cx + 128,
          v = y - cy + 128;
        assert(
          u > 0 && u < 255 && v > 0 && v < 255,
          kind + " frame overflow " + r + c,
        );
        const j = ((r * size + v) * sheet.width + c * size + u) * 4;
        data.copy(sheet.data, j, i, i + 3);
        sheet.data[j + 3] = 255;
      }
    }
  fs.writeFileSync(
    "assets/references/local/" + kind + ".png",
    PNG.sync.write(sheet),
  );
}

// Keep a small light/dark contact sheet for visual review.
const preview = new PNG({ width: 1024, height: 512 });
for (const [k, name] of ["hero", "bat"].entries()) {
  const atlas = PNG.sync.read(
    fs.readFileSync("assets/references/local/" + name + ".png"),
  );
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 512; x++) {
      const j = (y * 1024 + k * 512 + x) * 4;
      const i = (y * 2048 + x * 2) * 4;
      const bg = (Math.floor(x / 128) + Math.floor(y / 128)) % 2 ? 235 : 26;
      for (let c = 0; c < 3; c++)
        preview.data[j + c] = atlas.data[i + 3] ? atlas.data[i + c] : bg;
      preview.data[j + 3] = 255;
    }
}
fs.writeFileSync(
  "assets/references/local/sprites.png",
  PNG.sync.write(preview),
);
