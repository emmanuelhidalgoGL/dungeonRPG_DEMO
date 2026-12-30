// Original diagnostic sprites. Each cell is 32 pixels with two pixels of foot clearance.
import { PNG } from "pngjs";
import fs from "node:fs";
fs.mkdirSync("public", { recursive: true });
for (const kind of ["hero", "bat"]) {
  const atlas = new PNG({ width: 128, height: 128 });
  for (let dir = 0; dir < 4; dir++)
    for (let frame = 0; frame < 4; frame++) {
      const ink = "16132e",
        gold = "ffc966",
        mint = "67f3d4";
      function rect(x, y, w, h, color) {
        const bytes = Buffer.from(color + "ff", "hex");
        for (let i = x; i < x + w; i++)
          for (let j = y; j < y + h; j++) {
            const px = dir === 2 ? 31 - i : i;
            bytes.copy(
              atlas.data,
              4 * (frame * 32 + px + (dir * 32 + j) * 128),
            );
          }
      }
      function box(x, y, w, h, color) {
        rect(x - 1, y - 1, w + 2, h + 2, ink);
        rect(x, y, w, h, color);
      }
      const step = [0, 1, 0, -1][frame];
      const side = dir === 1 || dir === 2;
      if (kind === "hero") {
        const lift = Math.abs(step);
        for (const sign of [-1, 1]) {
          const x = 14 + sign * (3 + (side ? step * 2 : 0));
          box(x, 24, 4, 5 - (sign * step > 0 ? 2 : 0), "775040");
        }
        box(10, 15 + lift, 12, 9, "156068");
        rect(11, 22 + lift, 10, 1, gold);
        box(8, 8 + lift, 16, 10, "207d82");
        box(11, 5 + lift, 10, 4, "47c5af");
        rect(10, 8 + lift, 12, 2, "47c5af");
        if (dir !== 3) {
          rect(side ? 8 : 10, 11 + lift, side ? 10 : 12, 6, ink);
          for (const x of side ? [10, 14] : [12, 18])
            rect(x, 13 + lift, 2, 2, gold);
        }
        rect(9, 18 + lift, 14, 2, "e5513d");
        rect(21, 19 + lift, 6, 2, "ff7947");
        rect(25, 20 + step, 3, 2, "ff7947");
      } else {
        for (const sign of [-1, 1]) {
          for (let j = 0; j < 10; j++) {
            const y =
              13 + Math.round((j + 1) * [-0.72, -0.16, 0.65, 0.16][frame]);
            const x = sign < 0 ? 10 - j : 21 + j;
            rect(x, y, 1, 7 - (j % 3), ink);
            rect(x, y + 1, 1, 4 - (j % 3), "495baf");
            rect(x, y, 1, 1, mint);
          }
          box(14 + sign * 3, 9, 4, 4, "566ac6");
        }
        box(11, 12, 10, 9, "383b81");
        if (dir !== 3)
          for (const x of side ? [11, 15] : [13, 17]) rect(x, 15, 2, 2, mint);
      }
    }
  fs.writeFileSync("public/demo-" + kind + ".png", PNG.sync.write(atlas));
}
