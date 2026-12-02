import type { PrismaClient } from "@prisma/client";

const DEMO_USER_ID = "dev-admin-a";
const DEMO_PLAYER_ID = 203999;

interface SeedDemoPredictionLogsProps {
  db: PrismaClient;
}

interface DemoPredictionSpec {
  stat: "pts" | "reb" | "ast";
  line: number;
  hitRate: number;
  shownDate: Date;
}

const buildSpecs = (props: {
  firstGameDate: Date;
  firstGamePts: number;
  secondGameDate: Date;
  secondGamePts: number;
}): DemoPredictionSpec[] => {
  const { firstGameDate, firstGamePts, secondGameDate, secondGamePts } = props;

  return [
    {
      stat: "pts",
      line: firstGamePts - 5,
      hitRate: 0.8,
      shownDate: firstGameDate,
    },
    {
      stat: "pts",
      line: firstGamePts + 5,
      hitRate: 0.25,
      shownDate: firstGameDate,
    },
    {
      stat: "pts",
      line: secondGamePts + 8,
      hitRate: 0.72,
      shownDate: secondGameDate,
    },
    {
      stat: "pts",
      line: 15.5,
      hitRate: 0.55,
      shownDate: new Date("2099-01-01T00:00:00.000Z"),
    },
  ];
};

export const seedDemoPredictionLogs = async (
  props: SeedDemoPredictionLogsProps,
): Promise<number> => {
  const { db } = props;

  const games = await db.gameLog.findMany({
    where: { playerId: DEMO_PLAYER_ID },
    orderBy: { gameDate: "asc" },
    take: 3,
    select: { gameDate: true, pts: true },
  });

  if (games.length < 2) {
    return 0;
  }

  const specs = buildSpecs({
    firstGameDate: games[0].gameDate,
    firstGamePts: games[0].pts,
    secondGameDate: games[1].gameDate,
    secondGamePts: games[1].pts,
  });

  let upserted = 0;

  for (const spec of specs) {
    await db.predictionLog.upsert({
      where: {
        userId_playerId_stat_line_shownDate: {
          userId: DEMO_USER_ID,
          playerId: DEMO_PLAYER_ID,
          stat: spec.stat,
          line: spec.line,
          shownDate: spec.shownDate,
        },
      },
      create: {
        userId: DEMO_USER_ID,
        playerId: DEMO_PLAYER_ID,
        stat: spec.stat,
        line: spec.line,
        lastN: 10,
        hitRate: spec.hitRate,
        n: 10,
        shownAt: spec.shownDate,
        shownDate: spec.shownDate,
      },
      update: {
        hitRate: spec.hitRate,
        lastN: 10,
        n: 10,
        settledAt: null,
        actualValue: null,
        outcomeOver: null,
      },
    });
    upserted += 1;
  }

  return upserted;
};