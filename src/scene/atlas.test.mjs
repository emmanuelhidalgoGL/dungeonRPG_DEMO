import { readFileSync } from "node:fs";
import { PNG } from "pngjs";
import { expect, it } from "vitest";

for (const kind of ["hero", "hero-2", "bat"]) {
  it(`ships sixteen unclipped ${kind} frames with stable anchors`, () => {
    const { width, height, data } = PNG.sync.read(
      readFileSync(`public/sprites/${kind}.png`),
    );
    expect([width, height]).toEqual([1024, 1024]);
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 4; col++) {
        let left = 256,
          right = -1,
          top = 256,
          bottom = -1;
        for (let y = 0; y < 256; y++)
          for (let x = 0; x < 256; x++) {
            if (!data[4 * ((row * 256 + y) * width + col * 256 + x) + 3])
              continue;
            left = Math.min(left, x);
            right = Math.max(right, x);
            top = Math.min(top, y);
            bottom = Math.max(bottom, y);
          }
        expect(right).toBeGreaterThan(left);
        expect(Math.min(left, top, 255 - right, 255 - bottom)).toBeGreaterThan(
          0,
        );
        if (kind !== "bat") expect(bottom).toBe(239);
        else {
          expect(Math.abs(left + right - 256)).toBeLessThanOrEqual(1);
          expect(Math.abs(top + bottom - 256)).toBeLessThanOrEqual(1);
        }
      }
  });
}

for (const kind of ["undead", "ghost", "demon"]) {
  it("ships a transparent " + kind + " sprite for both views", () => {
    const { width, height, data } = PNG.sync.read(
      readFileSync("public/sprites/" + kind + ".png"),
    );
    expect(width).toBe(height);
    expect(data[3]).toBe(0);
    expect(
      data[(Math.floor(height / 2) * width + Math.floor(width / 2)) * 4 + 3],
    ).toBeGreaterThan(0);
  });
}
