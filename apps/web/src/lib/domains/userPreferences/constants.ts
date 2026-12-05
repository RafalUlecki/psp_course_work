import {
  DEFAULT_LAST_N_TEN,
  isDefaultLastN,
} from "hoverate/shared/clientSettings/defaultLastN";

import type { DefaultLastN } from "hoverate/shared/clientSettings/defaultLastN";

export const DEFAULT_USER_LAST_N: DefaultLastN = DEFAULT_LAST_N_TEN;

export const toDefaultLastN = (value: number): DefaultLastN =>
  isDefaultLastN(value) ? value : DEFAULT_USER_LAST_N;