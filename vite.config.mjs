import { existsSync } from "node:fs";
import { defineConfig } from "vite";
export default defineConfig(({ command }) => {
  const local = {};
  if (command === "serve") {
    for (const kind of ["hero", "hero-2", "bat"]) {
      const path = "assets/references/local/" + kind + ".png";
      if (existsSync(path)) local[kind] = "/" + path;
    }
  }
  return { define: { __LOCAL_SPRITES__: JSON.stringify(local) } };
});
