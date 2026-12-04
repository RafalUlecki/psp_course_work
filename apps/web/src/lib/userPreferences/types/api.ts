import type { DefaultLastN } from "./defaultLastN";

export interface UserPreferencesBody {
  userId: string;
  defaultLastN: DefaultLastN;
}

export type UserPreferencesHttpResult =
  | { status: 200; body: UserPreferencesBody }
  | { status: 400; body: { error: string } }
  | { status: 401; body: { error: string } }
  | { status: 405; body: { error: string } };