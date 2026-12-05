import playersJson from "../../../../../extension/data/players.json";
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

const compareNormalizedPlayerNames = (
  leftName: string,
  rightName: string,
): number => {
  if (leftName < rightName) {
    return -1;
  }

  if (leftName > rightName) {
    return 1;
  }

  return 0;
};

export const loadComparePlayerOptions = (): ComparePlayerOption[] => {
  const entries = Object.entries(playersJson as Record<string, number>);

  return entries
    .sort(([nameA, idA], [nameB, idB]) => {
      const byName = compareNormalizedPlayerNames(nameA, nameB);

      if (byName !== 0) {
        return byName;
      }

      return idA - idB;
    })
    .map(([normalizedName, id]) => ({
      id,
      label: formatDisplayName(normalizedName),
    }));
};