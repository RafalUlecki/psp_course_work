import { prismaUserStore } from "@/src/lib/auth/prismaUserStore";
import type { UserStore } from "@/src/lib/auth/types/userStore";

import type { HandleMeRequestProps } from "./types/handleMeRequest";
import type { MeHttpResult } from "./types/meApi";

const NOT_FOUND_ERROR = "user_not_found";

export const handleMeRequest = async (
  props: HandleMeRequestProps,
  userStore: UserStore = prismaUserStore,
): Promise<MeHttpResult> => {
  const { auth } = props;
  const user = await userStore.findById(auth.userId);

  if (user === null) {
    return { status: 404, body: { error: NOT_FOUND_ERROR } };
  }

  return {
    status: 200,
    body: {
      email: user.email,
      clientId: user.clientId,
      role: user.role,
    },
  };
};