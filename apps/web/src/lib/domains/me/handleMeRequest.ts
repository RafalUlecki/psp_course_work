import { prismaUserStore } from "@/src/lib/platform/auth/prismaUserStore";
import type { UserStore } from "@/src/lib/platform/auth/types/userStore";

import { jsonHttpOk, notFoundJson } from "../../platform/http/jsonHttpResult";
import { USER_NOT_FOUND_ERROR } from "./errors";
import type { HandleMeRequestProps } from "./types/handleMeRequest";
import type { MeHttpResult } from "./types/meApi";

export const handleMeRequest = async (
  props: HandleMeRequestProps,
  userStore: UserStore = prismaUserStore,
): Promise<MeHttpResult> => {
  const { auth } = props;
  const user = await userStore.findById(auth.userId);

  if (user === null) {
    return notFoundJson(USER_NOT_FOUND_ERROR);
  }

  return jsonHttpOk(200, {
    email: user.email,
    clientId: user.clientId,
    role: user.role,
  });
};