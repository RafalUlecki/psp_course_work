import { HANDOFF_STATE_MAX_LENGTH } from "../constants";

export const isValidHandoffState = (state: string): boolean =>
  state.length > 0 && state.length <= HANDOFF_STATE_MAX_LENGTH;