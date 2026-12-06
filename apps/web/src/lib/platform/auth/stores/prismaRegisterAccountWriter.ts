import { randomUUID } from "node:crypto";
import { USER_ROLE_MEMBER } from "hoverate/shared/auth/userRole";

import { DEFAULT_USER_LAST_N } from "../../../domains/userPreferences/constants";
import { prisma } from "../../../prisma";
import type {
  RegisterAccountInput,
  RegisterAccountResult,
  RegisterAccountWriter,
} from "./types/registerAccountWriter";

export const prismaRegisterAccountWriter: RegisterAccountWriter = {
  registerAccount: async (
    input: RegisterAccountInput,
  ): Promise<RegisterAccountResult> => {
    const { email, passwordHash } = input;

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing !== null) {
      return { ok: false, kind: "email_taken" };
    }

    const userId = randomUUID();

    const user = await prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          id: userId,
          email,
          passwordHash,
          role: USER_ROLE_MEMBER,
        },
      });
      await tx.userPreferences.create({
        data: { userId: createdUser.id, defaultLastN: DEFAULT_USER_LAST_N },
      });
      return createdUser;
    });

    return {
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        passwordHash: user.passwordHash,
        role: user.role,
      },
    };
  },
};