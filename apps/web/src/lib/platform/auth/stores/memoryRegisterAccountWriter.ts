import { randomUUID } from "node:crypto";
import { USER_ROLE_MEMBER } from "hoverate/shared/auth/userRole";

import { createMemoryUserStore } from "./memoryUserStore";
import type {
  RegisterAccountInput,
  RegisterAccountResult,
  RegisterAccountWriter,
} from "./types/registerAccountWriter";
import type { UserStore } from "./types/userStore";

export const createMemoryRegisterAccountWriter = (
  userStore: UserStore = createMemoryUserStore(),
): RegisterAccountWriter => ({
  registerAccount: async (
    input: RegisterAccountInput,
  ): Promise<RegisterAccountResult> => {
    const existing = await userStore.findByEmail(input.email);

    if (existing !== null) {
      return { ok: false, kind: "email_taken" };
    }

    const user = await userStore.insert({
      id: randomUUID(),
      email: input.email,
      passwordHash: input.passwordHash,
      role: USER_ROLE_MEMBER,
    });

    return { ok: true, user };
  },
});