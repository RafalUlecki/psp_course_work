import { randomUUID } from "node:crypto";
import { USER_ROLE_ADMIN } from "hoverate/shared/auth/userRole";

import { DEFAULT_CLIENT_LAST_N } from "../../domains/clientSettings/constants";
import { DEFAULT_USER_LAST_N } from "../../domains/userPreferences/constants";
import { prisma } from "../../prisma";
import type {
  RegisterAccountInput,
  RegisterAccountResult,
  RegisterAccountWriter,
} from "./types/registerAccountWriter";

export const prismaRegisterAccountWriter: RegisterAccountWriter = {
  registerAccount: async (
    input: RegisterAccountInput,
  ): Promise<RegisterAccountResult> => {
    const { email, passwordHash, clientName } = input;

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing !== null) {
      return { ok: false, kind: "email_taken" };
    }

    const clientId = randomUUID();
    const userId = randomUUID();

    const user = await prisma.$transaction(async (tx) => {
      await tx.client.create({
        data: { id: clientId, name: clientName },
      });
      await tx.clientSettings.create({
        data: { clientId, defaultLastN: DEFAULT_CLIENT_LAST_N },
      });
      const createdUser = await tx.user.create({
        data: {
          id: userId,
          email,
          passwordHash,
          clientId,
          role: USER_ROLE_ADMIN,
        },
      });
      await tx.userPreferences.create({
        data: { userId: createdUser.id, defaultLastN: DEFAULT_USER_LAST_N },
      });
      return createdUser;
    });

    return { ok: true, user };
  },
};