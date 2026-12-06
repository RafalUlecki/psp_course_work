import { badRequestJson, jsonHttpError, jsonHttpOk } from "../../http/jsonHttpResult";
import { createAuthTokenPair } from "../token/createAuthTokenPair";
import { INVALID_CREDENTIALS_ERROR } from "../errors";
import { parseLoginBody } from "./parseLoginBody";
import { hashPassword, verifyPassword } from "../env/passwordHash";
import { prismaAuthTokenStore } from "../stores/prismaAuthTokenStore";
import { prismaUserStore } from "../stores/prismaUserStore";
import type { AuthTokenStore } from "../stores/types/authTokenStore";
import type {
  HandleLoginRequestProps,
  LoginHttpResult,
} from "./types/handleLoginRequest";
import type { UserStore } from "../stores/types/userStore";

const invalidCredentialsResult = (): LoginHttpResult =>
  jsonHttpError(401, INVALID_CREDENTIALS_ERROR);

let dummyPasswordHashPromise: Promise<string> | null = null;

const dummyPasswordHash = (): Promise<string> => {
  if (dummyPasswordHashPromise === null) {
    dummyPasswordHashPromise = hashPassword({
      password: "dummy-password-not-used",
    });
  }
  return dummyPasswordHashPromise;
};

export const handleLoginRequest = async (
  props: HandleLoginRequestProps,
  userStore: UserStore = prismaUserStore,
  tokenStore: AuthTokenStore = prismaAuthTokenStore,
): Promise<LoginHttpResult> => {
  const { bodyText, now = new Date() } = props;
  const parsed = parseLoginBody({ bodyText });

  if (!parsed.ok) {
    return badRequestJson(parsed.error);
  }

  const user = await userStore.findByEmail(parsed.email);
  const passwordHash =
    user === null ? await dummyPasswordHash() : user.passwordHash;
  const passwordMatches = await verifyPassword({
    password: parsed.password,
    passwordHash,
  });

  if (user === null || !passwordMatches) {
    return invalidCredentialsResult();
  }

  const pair = await createAuthTokenPair(
    {
      userId: user.id,
      now,
    },
    tokenStore,
  );

  return jsonHttpOk(200, {
    token: pair.accessToken,
    refreshToken: pair.refreshToken,
    accessExpiresAt: pair.accessExpiresAt.toISOString(),
  });
};
