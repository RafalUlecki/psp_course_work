import { PrismaClient, Venue } from "@prisma/client";

import { buildPlayerNameMap } from "../../domains/players/playerNameMap";
import { ESPN_GAME_LOG_SOURCE } from "./constants";
import type { ImportedGameLogRow } from "./types/importedGameLogRow";
import type { GameLogImportDb } from "./types/runGameLogImport";

const toVenue = (venue: ImportedGameLogRow["venue"]): Venue =>
  venue === "home" ? Venue.home : Venue.away;

export const createPrismaGameLogImportDb = (
  prisma: PrismaClient,
): GameLogImportDb => ({
  loadPlayersByNormalizedName: async (): Promise<Map<string, number>> => {
    const players = await prisma.player.findMany({
      select: { id: true, name: true },
    });

    return buildPlayerNameMap(players);
  },
  upsertGameLogsForEvent: async (props): Promise<{
    inserted: number;
    skipped: number;
  }> => {
    const { rows } = props;

    return prisma.$transaction(async (tx) => {
      let inserted = 0;
      let skipped = 0;

      for (const row of rows) {
        const existing = await tx.gameLog.findUnique({
          where: {
            playerId_source_sourceGameId: {
              playerId: row.playerId,
              source: ESPN_GAME_LOG_SOURCE,
              sourceGameId: row.sourceGameId,
            },
          },
          select: { id: true },
        });

        if (existing !== null) {
          skipped += 1;
        } else {
          inserted += 1;
        }

        await tx.gameLog.upsert({
          where: {
            playerId_source_sourceGameId: {
              playerId: row.playerId,
              source: ESPN_GAME_LOG_SOURCE,
              sourceGameId: row.sourceGameId,
            },
          },
          create: {
            playerId: row.playerId,
            source: ESPN_GAME_LOG_SOURCE,
            sourceGameId: row.sourceGameId,
            gameDate: row.gameDate,
            opponent: row.opponent,
            venue: toVenue(row.venue),
            pts: row.pts,
            reb: row.reb,
            ast: row.ast,
          },
          update: {
            gameDate: row.gameDate,
            opponent: row.opponent,
            venue: toVenue(row.venue),
            pts: row.pts,
            reb: row.reb,
            ast: row.ast,
          },
        });
      }

      return { inserted, skipped };
    });
  },
});