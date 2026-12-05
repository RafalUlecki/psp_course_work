import {
  badRequestJson,
  jsonHttpError,
  jsonHttpOk,
} from "../http/jsonHttpResult";
import { createAuthTokenPair } from "./createAuthTokenPair";
import { EMAIL_ALREADY_REGISTERED_ERROR } from "./errors";
import { parseRegisterBody } from "./parseRegisterBody";
import { hashPassword } from "./passwordHash";
import { prismaAuthTokenStore } from "./prismaAuthTokenStore";
import { prismaRegisterAccountWriter } from "./prismaRegisterAccountWriter";
import type { AuthTokenStore } from "./types/authTokenStore";
import type {
  HandleRegisterRequestProps,
  RegisterHttpResult,
} from "./types/handleRegisterRequest";
import type { RegisterAccountWriter } from "./types/registerAccountWriter";

const clientNameFromEmail = (email: string): string => {
  const localPart = email.split("@")[0] ?? email;
  const trimmed = localPart.trim();
  return trimmed.length > 0 ? trimmed : email;
};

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
    clientName: clientNameFromEmail(parsed.email),
  });

  if (!registered.ok) {
    return jsonHttpError(409, EMAIL_ALREADY_REGISTERED_ERROR);
  }

  const pair = await createAuthTokenPair(
    {
      userId: registered.user.id,
      clientId: registered.user.clientId,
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