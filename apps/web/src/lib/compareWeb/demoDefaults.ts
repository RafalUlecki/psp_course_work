import { DEFAULT_LAST_N_TEN } from "psp_course_work/shared/clientSettings/defaultLastN";
import { STAT_KEY_PTS } from "psp_course_work/shared/hitRate/statKey";

import type { CompareFormValues } from "./compareFormSchema";

export const COMPARE_DEMO_PLAYER_ID_A = "203999";
export const COMPARE_DEMO_PLAYER_ID_B = "1629029";
export const COMPARE_DEMO_LINE = 24.5;
export const COMPARE_DEMO_STAT = STAT_KEY_PTS;
export const COMPARE_DEMO_LAST_N = DEFAULT_LAST_N_TEN;

export const COMPARE_DEMO_LINE_QUERY = String(COMPARE_DEMO_LINE);
export const COMPARE_DEMO_LAST_N_QUERY = String(COMPARE_DEMO_LAST_N);

export const COMPARE_DEMO_FORM_DEFAULTS: CompareFormValues = {
  playerIdA: COMPARE_DEMO_PLAYER_ID_A,
  playerIdB: COMPARE_DEMO_PLAYER_ID_B,
  stat: COMPARE_DEMO_STAT,
  line: COMPARE_DEMO_LINE,
  lastN: COMPARE_DEMO_LAST_N,
};