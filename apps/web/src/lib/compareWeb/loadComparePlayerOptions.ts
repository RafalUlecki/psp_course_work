import playersJson from "../../../../extension/data/players.json";
import type { ComparePlayerOption } from "./types/comparePlayerOption";

const formatDisplayName = (normalizedName: string): string =>
  normalizedName
    .split(" ")
    .map((part) => {
      if (part.length === 0) {
        return part;
      }

      return `${part.charAt(0).toUpperCase()}${part.slice(1)}`;
    })
    .join(" ");

export const loadComparePlayerOptions = (): ComparePlayerOption[] => {
  const entries = Object.entries(playersJson as Record<string, number>);

  return entries
    .map(([normalizedName, id]) => ({
      id,
      label: formatDisplayName(normalizedName),
    }))
    .sort((left, right) => left.label.localeCompare(right.label));
};