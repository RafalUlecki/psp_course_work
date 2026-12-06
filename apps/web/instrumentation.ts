import { assertAuthEnv } from "./src/lib/platform/auth/env/assertAuthEnv";

export const register = (): void => {
  assertAuthEnv();
};
