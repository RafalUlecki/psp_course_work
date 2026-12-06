import type {
  FETCH_PROFILE_MESSAGE,
  SIGN_OUT_MESSAGE,
  START_SIGN_IN_MESSAGE,
} from "../../constants";
import type { MeProfile } from "../../profile/types/meProfile";

export interface StartSignInMessage {
  type: typeof START_SIGN_IN_MESSAGE;
}

export interface SignOutMessage {
  type: typeof SIGN_OUT_MESSAGE;
}

export interface FetchProfileMessage {
  type: typeof FETCH_PROFILE_MESSAGE;
}

export interface FetchProfileSuccessResponse {
  ok: true;
  profile: MeProfile | null;
}

export interface FetchProfileFailureResponse {
  ok: false;
}

export type FetchProfileResponse =
  | FetchProfileSuccessResponse
  | FetchProfileFailureResponse;

export type AuthRuntimeMessage =
  | StartSignInMessage
  | SignOutMessage
  | FetchProfileMessage;