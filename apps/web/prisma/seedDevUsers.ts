import type { PrismaClient } from "@prisma/client";

import { DEV_USERS } from "../src/lib/platform/auth/devUsers";
import { hashPassword } from "../src/lib/platform/auth/env/passwordHash";

interface SeedDevUsersProps {
  db: PrismaClient;
}

export const seedDevUsers = async (
  props: SeedDevUsersProps,
): Promise<void> => {
  const { db } = props;

  for (const devUser of DEV_USERS) {
    const passwordHash = await hashPassword({ password: devUser.password });

    await db.user.upsert({
      where: { id: devUser.id },
      create: {
        id: devUser.id,
        email: devUser.email,
        passwordHash,
        role: devUser.role,
      },
      update: {
        email: devUser.email,
        passwordHash,
        role: devUser.role,
      },
    });
  }
};