export const names = {
  R01: "Entrance Hall",
  R02: "Echo Passage",
  R03: "Abandoned Mine",
  R04: "Forgotten Crypt",
  R05: "Hidden Cache",
  R06: "Broken Bridge",
  R07: "Sanctuary",
  R08: "Ashen Throne",
};
export type Room = keyof typeof names;
export const directions = ["south", "west", "east", "north"] as const;
export type Direction = (typeof directions)[number];
export const opposite = {
  south: "north",
  north: "south",
  east: "west",
  west: "east",
} as const;
export const links: Record<Room, Partial<Record<Direction, Room>>> = {
  R01: { north: "R02" },
  R02: { south: "R01", west: "R03", east: "R04" },
  R03: { east: "R02", north: "R06" },
  R04: { west: "R02", east: "R05", north: "R06" },
  R05: { west: "R04" },
  R06: { west: "R03", east: "R04", north: "R07" },
  R07: { south: "R06", north: "R08" },
  R08: { south: "R07" },
};
export const landmarks: Record<Room, [string, string]> = {
  R01: [
    "Waystone",
    "Follow the golden markers to Echo Passage. The path divides beyond the arch.",
  ],
  R02: [
    "Trail sign",
    "West leads to the mine. East leads to the crypt. Both paths meet at Broken Bridge.",
  ],
  R03: [
    "Ore cart",
    "The miners left their tools behind. A warm draft rises from the north.",
  ],
  R04: [
    "Gravestone",
    "A faint purple light spills from a hidden chamber to the east.",
  ],
  R05: ["Sealed chest", "A spectral seal holds the lid shut."],
  R06: ["Bridge marker", "Cross the broken span to reach the Sanctuary."],
  R07: ["Shrine", "The Ashen Throne lies beyond the northern arch."],
  R08: ["Obsidian altar", "The stone is still hot. The cavern ends here."],
};
