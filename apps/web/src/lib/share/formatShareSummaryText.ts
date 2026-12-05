import { PROPHOVER_DISPLAY_NAME } from "psp_course_work/shared/brand/displayName";
import { formatShareLine } from "./formatShareLine";
import type { ShareCardModel } from "./types/shareCardModel";

export const resolveShareHitRatePercent = (
  hitRate: number | null,
): number | null => {
  if (hitRate === null) {
    return null;
  }

  return Math.round(hitRate * 100);
};

export const formatShareSummaryText = (model: ShareCardModel): string => {
  const percent = resolveShareHitRatePercent(model.hitRate);
  const percentLabel = percent === null ? "—" : String(percent);
  const lineText = formatShareLine(model.line);

  return `${model.playerName} · ${model.stat} over ${lineText} · ${percentLabel}% (${model.hits}/${model.n}, last ${model.n}) · ${PROPHOVER_DISPLAY_NAME}`;
};