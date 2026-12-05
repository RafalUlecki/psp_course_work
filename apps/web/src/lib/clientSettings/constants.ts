import {
  DEFAULT_LAST_N_TEN,
  isDefaultLastN,
  type DefaultLastN,
} from "psp_course_work/shared/clientSettings/defaultLastN";

export const DEFAULT_CLIENT_LAST_N: DefaultLastN = DEFAULT_LAST_N_TEN;

export const toDefaultLastN = (value: number): DefaultLastN =>
  isDefaultLastN(value) ? value : DEFAULT_CLIENT_LAST_N;