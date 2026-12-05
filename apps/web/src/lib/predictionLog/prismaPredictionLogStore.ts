import type { StatKey } from "psp_course_work/shared/hitRate/statKey";

import { prisma } from "../prisma";
import type { PredictionLogStore } from "./types/predictionLogStore";

export const prismaPredictionLogStore: PredictionLogStore = {
  upsertShown: async (input) => {
    const row = await prisma.predictionLog.upsert({
      where: {
        userId_playerId_stat_line_shownDate: {
          userId: input.userId,
          playerId: input.playerId,
          stat: input.stat,
          line: input.line,
          shownDate: input.shownDate,
        },
      },
      create: {
        userId: input.userId,
        playerId: input.playerId,
        stat: input.stat,
        line: input.line,
        lastN: input.lastN,
        opponent: input.opponent ?? null,
        venue: input.venue ?? null,
        hitRate: input.hitRate,
        n: input.n,
        shownAt: input.shownAt,
        shownDate: input.shownDate,
      },
      update: {
        lastN: input.lastN,
        opponent: input.opponent ?? null,
        venue: input.venue ?? null,
        hitRate: input.hitRate,
        n: input.n,
        shownAt: input.shownAt,
      },
    });

    return {
      id: row.id,
      userId: row.userId,
      playerId: row.playerId,
      stat: row.stat as StatKey,
      line: row.line,
      lastN: row.lastN,
      opponent: row.opponent ?? undefined,
      venue: row.venue ?? undefined,
      hitRate: row.hitRate,
      n: row.n,
      shownAt: row.shownAt,
      shownDate: row.shownDate,
    };
  },
};