export const HIT_STRIP_CELL_HIT = "hit";
export const HIT_STRIP_CELL_MISS = "miss";

export const HIT_STRIP_CELL_STATES = [
  HIT_STRIP_CELL_HIT,
  HIT_STRIP_CELL_MISS,
] as const;

export type HitStripCellState = (typeof HIT_STRIP_CELL_STATES)[number];