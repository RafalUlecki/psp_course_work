import { prisma } from "../../prisma";
import { toDefaultLastN } from "../clientSettings/constants";
import type { UserPreferencesStore } from "./types/userPreferencesStore";

export const prismaUserPreferencesStore: UserPreferencesStore = {
  getByUserId: async (userId) => {
    const row = await prisma.userPreferences.findUnique({
      where: { userId },
      select: { userId: true, defaultLastN: true },
    });

    if (row === null) {
      return null;
    }

    return {
      userId: row.userId,
      defaultLastN: toDefaultLastN(row.defaultLastN),
    };
  },
  upsertByUserId: async (userId, defaultLastN) => {
    const row = await prisma.userPreferences.upsert({
      where: { userId },
      create: { userId, defaultLastN },
      update: { defaultLastN },
      select: { userId: true, defaultLastN: true },
    });

    return {
      userId: row.userId,
      defaultLastN: toDefaultLastN(row.defaultLastN),
    };
  },
};