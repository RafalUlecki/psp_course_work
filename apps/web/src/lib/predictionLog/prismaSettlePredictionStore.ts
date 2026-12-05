import { prisma } from "../prisma";
import type { StatKey } from "psp_course_work/shared/hitRate/statKey";
import type {
  SettleGameLogReader,
  SettlePredictionStore,
} from "./types/settlePredictionStore";

export const prismaSettlePredictionStore: SettlePredictionStore = {
  listUnsettled: async () => {
    const rows = await prisma.predictionLog.findMany({
      where: { settledAt: null },
      select: {
        id: true,
        playerId: true,
        stat: true,
        line: true,
        shownDate: true,
      },
    });

    return rows.map((row) => ({
      id: row.id,
      playerId: row.playerId,
      stat: row.stat as StatKey,
      line: row.line,
      shownDate: row.shownDate,
    }));
  },

  applySettlement: async (update) => {
    await prisma.predictionLog.update({
      where: { id: update.id },
      data: {
        actualValue: update.actualValue,
        outcomeOver: update.outcomeOver,
        settledAt: update.settledAt,
      },
    });
  },
};

export const prismaSettleGameLogReader: SettleGameLogReader = {
  findFirstGameInWindow: async (props) => {
    const { playerId, fromDate, toDate } = props;

    const row = await prisma.gameLog.findFirst({
      where: {
        playerId,
        gameDate: {
          gte: fromDate,
          lte: toDate,
        },
      },
      orderBy: { gameDate: "asc" },
      select: {
        gameDate: true,
        pts: true,
        reb: true,
        ast: true,
      },
    });

    if (row === null) {
      return null;
    }

    return {
      gameDate: row.gameDate,
      pts: row.pts,
      reb: row.reb,
      ast: row.ast,
    };
  },
};