import { formatShareLine } from "./formatShareLine";
import type { ShareCardModel } from "./types/shareCardModel";

export interface BuildShareUrlStubOptions {
  origin: string;
  model: ShareCardModel;
}

export const buildShareUrlStub = (
  options: BuildShareUrlStubOptions,
): string => {
  const { origin, model } = options;
  const params = new URLSearchParams({
    player: model.playerName,
    stat: model.stat,
    line: formatShareLine(model.line),
    n: String(model.n),
    hits: String(model.hits),
  });

  if (model.hitRate !== null) {
    params.set("hitRate", String(model.hitRate));
  }

  return `${origin}/share?${params.toString()}`;
};