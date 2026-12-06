import {
  badRequestJson,
  jsonHttpError,
  jsonHttpOk,
} from "../../http/jsonHttpResult";
import { createAuthTokenPair } from "../token/createAuthTokenPair";
import { EMAIL_ALREADY_REGISTERED_ERROR } from "../errors";
import { parseRegisterBody } from "./parseRegisterBody";
import { hashPassword } from "../env/passwordHash";
import { prismaAuthTokenStore } from "../stores/prismaAuthTokenStore";
import { prismaRegisterAccountWriter } from "../stores/prismaRegisterAccountWriter";
import type { AuthTokenStore } from "../stores/types/authTokenStore";
import type {
  HandleRegisterRequestProps,
  RegisterHttpResult,
} from "./types/handleRegisterRequest";
import type { RegisterAccountWriter } from "../stores/types/registerAccountWriter";

export const handleRegisterRequest = async (
  props: HandleRegisterRequestProps,
  registerAccountWriter: RegisterAccountWriter = prismaRegisterAccountWriter,
  tokenStore: AuthTokenStore = prismaAuthTokenStore,
): Promise<RegisterHttpResult> => {
  const { bodyText, now = new Date() } = props;
  const parsed = parseRegisterBody({ bodyText });

  if (!parsed.ok) {
    return badRequestJson(parsed.error);
  }

  const passwordHash = await hashPassword({ password: parsed.password });
  const registered = await registerAccountWriter.registerAccount({
    email: parsed.email,
    passwordHash,
  });

  if (!registered.ok) {
    return jsonHttpError(409, EMAIL_ALREADY_REGISTERED_ERROR);
  }

  const pair = await createAuthTokenPair(
    {
      userId: registered.user.id,
      now,
    },
    tokenStore,
  );

  return jsonHttpOk(201, {
    token: pair.accessToken,
    refreshToken: pair.refreshToken,
    accessExpiresAt: pair.accessExpiresAt.toISOString(),
  });
};