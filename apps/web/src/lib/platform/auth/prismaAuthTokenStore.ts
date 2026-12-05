import { prisma } from "../../prisma";
import { mapAuthTokenRecord } from "./mapAuthTokenRecord";
import type { AuthTokenStore } from "./types/authTokenStore";

export const prismaAuthTokenStore: AuthTokenStore = {
  insert: async (record) => {
    const row = await prisma.authToken.create({
      data: {
        id: record.id,
        userId: record.userId,
        clientId: record.clientId,
        tokenHash: record.tokenHash,
        kind: record.kind,
        familyId: record.familyId,
        createdAt: record.createdAt,
        expiresAt: record.expiresAt,
        revokedAt: record.revokedAt,
      },
    });

    return mapAuthTokenRecord(row);
  },
  findByTokenHash: async (tokenHash) => {
    const row = await prisma.authToken.findUnique({
      where: { tokenHash },
    });

    return row === null ? null : mapAuthTokenRecord(row);
  },
  revokeByTokenHash: async (tokenHash, revokedAt) => {
    const result = await prisma.authToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt },
    });
    return result.count > 0;
  },
  revokeByFamilyId: async (familyId, revokedAt) => {
    const result = await prisma.authToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt },
    });
    return result.count;
  },
};
