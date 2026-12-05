import { prisma } from "../../prisma";
import type { AccuracyPredictionReader } from "./types/accuracyReader";

export const prismaAccuracyReader: AccuracyPredictionReader = {
  listSettledInShownDateRange: async (props) => {
    const { fromDate, toDate } = props;

    const rows = await prisma.predictionLog.findMany({
      where: {
        settledAt: { not: null },
        outcomeOver: { not: null },
        shownDate: {
          gte: fromDate,
          lte: toDate,
        },
      },
      select: {
        hitRate: true,
        outcomeOver: true,
      },
    });

    return rows
      .filter((row) => row.outcomeOver !== null)
      .map((row) => ({
        hitRate: row.hitRate,
        outcomeOver: row.outcomeOver as boolean,
      }));
  },
};