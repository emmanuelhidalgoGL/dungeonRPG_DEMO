import type { Species } from "../data/enemies";
import type { Appearance } from "../domain/game";
declare const __LOCAL_SPRITES__: Record<string, string>;
export function spriteUrl(kind: Appearance | Species) {
  return (
    __LOCAL_SPRITES__[kind] ??
    import.meta.env.BASE_URL + "sprites/" + kind + ".png"
  );
}
