import { prisma } from "../../prisma";
import { recordRefreshRun } from "./recordRefreshRun";
import type { DataRefreshRunWriter } from "./types/recordRefreshRun";
import type { LastUpdatedAtReader } from "./types/getLastUpdatedAt";
import { getLastSuccessfulRefreshFinishedAt } from "./getLastSuccessfulRefreshFinishedAt";

interface PrismaDataRefreshRunClient {
  dataRefreshRun: {
    create: (args: {
      data: {
        startedAt: Date;
        finishedAt: Date;
        status: "ok" | "failed";
        gamesInserted: number;
        error: string | null;
      };
    }) => Promise<unknown>;
    findFirst: (args: {
      where: { status: "ok" };
      orderBy: { finishedAt: "desc" };
      select: { finishedAt: true };
    }) => Promise<{ finishedAt: Date } | null>;
  };
}

export const createPrismaDataRefreshRunWriter = (
  db: PrismaDataRefreshRunClient = prisma,
): DataRefreshRunWriter => ({
  recordRefreshRun: (input) => recordRefreshRun(input, db),
});

export const createPrismaLastUpdatedAtReader = (
  db: PrismaDataRefreshRunClient = prisma,
): LastUpdatedAtReader => ({
  getLastSuccessfulRefreshFinishedAt: () =>
    getLastSuccessfulRefreshFinishedAt(db),
});

export const prismaDataRefreshRunWriter: DataRefreshRunWriter =
  createPrismaDataRefreshRunWriter();

export const prismaLastUpdatedAtReader: LastUpdatedAtReader =
  createPrismaLastUpdatedAtReader();