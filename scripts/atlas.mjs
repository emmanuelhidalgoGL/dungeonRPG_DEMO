import { PNG } from "pngjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const size = 256;
fs.mkdirSync("assets/references/local", { recursive: true });
const kinds = ["hero", "hero-2", "bat"];
for (const kind of kinds) {
  const hero = kind !== "bat";
  const { width, height, data } = PNG.sync.read(
    fs.readFileSync("assets/references/" + kind + ".png"),
  );
  assert(
    hero ? width === height : width === 1774 && height === 887,
    hero
      ? "Expected a square 4×4 hero sheet"
      : "Expected a 1774×887 bat reference",
  );
  const sheet = new PNG({ width: size * 4, height: size * 4 });
  if (hero) {
    const cuts = Array.from({ length: 5 }, (_, i) =>
      Math.round((i * width) / 4),
    );
    // The second sheet has a label gutter and unevenly spaced rows.
    const labeled = kind === "hero-2";
    if (labeled) assert(width === 1254, "Expected the labeled 1254px sheet");
    const xs = labeled ? [170, 430, 695, 965, 1254] : cuts;
    const ys = labeled ? [0, 305, 596, 884, 1254] : cuts;
    const stride = width / 4;
    const frames = [];
    let tallest = 0;
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++) {
        let top = height,
          bottom = -1;
        for (let y = ys[r]; y < ys[r + 1]; y++)
          for (let x = xs[c]; x < xs[c + 1]; x++) {
            if (data[4 * (y * width + x) + 3] <= 210) continue;
            top = Math.min(top, y);
            bottom = Math.max(bottom, y);
          }
        assert(bottom >= top, "Empty hero frame " + r + "," + c);
        tallest = Math.max(tallest, bottom - top + 1);
        frames.push({ r, c, top, bottom });
      }
    const scale = Math.min(208 / tallest, (size - 2) / stride);
    for (const { r, c, top, bottom } of frames) {
      for (let v = 0; v < 240; v++) {
        const y = bottom - Math.floor((239 - v) / scale);
        if (y < top) continue;
        for (let u = 0; u < size; u++) {
          const x = Math.floor(
            (labeled ? (xs[c] + xs[c + 1]) / 2 : (c + 0.5) * stride) +
              (u + 0.5 - 128) / scale,
          );
          if (x < xs[c] || x >= xs[c + 1]) continue;
          const i = 4 * (y * width + x);
          if (data[i + 3] <= 210) continue;
          const j = 4 * ((r * size + v) * sheet.width + c * size + u);
          data.copy(sheet.data, j, i, i + 3);
          sheet.data[j + 3] = 255;
        }
      }
    }
  } else {
    const xs = [908, 1118, 1347, 1540, 1774];
    const ys = [0, 231, 443, 659, 887];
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
        const cy = Math.round((Math.min(...yy) + Math.max(...yy)) / 2);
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
  }
  fs.writeFileSync(
    "assets/references/local/" + kind + ".png",
    PNG.sync.write(sheet),
  );
}

// Keep a small light/dark contact sheet for visual review.
const preview = new PNG({ width: kinds.length * 512, height: 512 });
for (const [k, name] of kinds.entries()) {
  const atlas = PNG.sync.read(
    fs.readFileSync("assets/references/local/" + name + ".png"),
  );
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 512; x++) {
      const j = (y * preview.width + k * 512 + x) * 4;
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
