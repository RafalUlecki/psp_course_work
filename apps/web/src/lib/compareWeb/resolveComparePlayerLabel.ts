import type { ComparePlayerOption } from "./types/comparePlayerOption";

export const resolveComparePlayerLabel = (props: {
  playerId: number;
  options: readonly ComparePlayerOption[];
}): string => {
  const { playerId, options } = props;

  return (
    options.find((option) => option.id === playerId)?.label ??
    `Player ${playerId}`
  );
};