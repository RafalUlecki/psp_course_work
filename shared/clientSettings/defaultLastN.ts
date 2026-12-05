export const DEFAULT_LAST_N_FIVE = 5;
export const DEFAULT_LAST_N_TEN = 10;

export const DEFAULT_LAST_N_VALUES = [
  DEFAULT_LAST_N_FIVE,
  DEFAULT_LAST_N_TEN,
] as const;

export type DefaultLastN = (typeof DEFAULT_LAST_N_VALUES)[number];

export const isDefaultLastN = (value: number): value is DefaultLastN =>
  value === DEFAULT_LAST_N_FIVE || value === DEFAULT_LAST_N_TEN;