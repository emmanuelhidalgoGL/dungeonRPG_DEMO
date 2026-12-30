import type { Appearance } from "../domain/game";
declare const __LOCAL_SPRITES__: Record<string, string>;
export function spriteUrl(kind: Appearance | "bat") {
  return (
    __LOCAL_SPRITES__[kind] ??
    import.meta.env.BASE_URL + "sprites/" + kind + ".png"
  );
}
