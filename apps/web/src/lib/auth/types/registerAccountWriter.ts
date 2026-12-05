import type { UserRecord } from "./userStore";

export interface RegisterAccountInput {
  email: string;
  passwordHash: string;
  clientName: string;
}

export type RegisterAccountResult =
  | { ok: true; user: UserRecord }
  | { ok: false; kind: "email_taken" };

export interface RegisterAccountWriter {
  registerAccount: (
    input: RegisterAccountInput,
  ) => Promise<RegisterAccountResult>;
}