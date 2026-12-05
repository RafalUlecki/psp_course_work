import { prisma } from "../../prisma";
import type { WatchlistStore } from "./types/watchlistStore";

const itemSelect = {
  id: true,
  userId: true,
  playerId: true,
} as const;

export const prismaWatchlistStore: WatchlistStore = {
  playerExists: async (playerId) => {
    const player = await prisma.player.findUnique({
      where: { id: playerId },
      select: { id: true },
    });
    return player !== null;
  },
  listByOwner: (userId) =>
    prisma.watchlistItem.findMany({
      where: { userId },
      select: itemSelect,
      orderBy: { id: "asc" },
    }),
  findItem: (userId, playerId) =>
    prisma.watchlistItem.findFirst({
      where: { userId, playerId },
      select: itemSelect,
    }),
  findItemById: (id) =>
    prisma.watchlistItem.findUnique({
      where: { id },
      select: itemSelect,
    }),
  createItem: (userId, playerId) =>
    prisma.watchlistItem.create({
      data: { userId, playerId },
      select: itemSelect,
    }),
  deleteItem: async (userId, playerId) => {
    const result = await prisma.watchlistItem.deleteMany({
      where: { userId, playerId },
    });
    return result.count > 0;
  },
  deleteItemById: async (id, userId) => {
    const result = await prisma.watchlistItem.deleteMany({
      where: { id, userId },
    });
    return result.count > 0;
  },
};