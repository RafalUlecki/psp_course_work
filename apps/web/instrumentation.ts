import { assertAuthEnv } from "./src/lib/platform/auth/assertAuthEnv";

export const register = (): void => {
  assertAuthEnv();
};
