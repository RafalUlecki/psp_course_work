import { assertAuthEnv } from "./src/lib/auth/assertAuthEnv";

export const register = (): void => {
  assertAuthEnv();
};
