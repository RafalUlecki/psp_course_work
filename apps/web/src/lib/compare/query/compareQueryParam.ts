export enum CompareQueryParam {
  playerIdA = "playerIdA",
  playerIdB = "playerIdB",
  stat = "stat",
  line = "line",
  lastN = "lastN",
}

export type CompareQueryParamName = `${CompareQueryParam}`;

export interface NormalizedCompareQuery {
  playerIdA?: string;
  playerIdB?: string;
  stat?: string;
  line?: string;
  lastN?: string;
}

export const compareQueryParamNames: CompareQueryParamName[] =
  Object.values(CompareQueryParam);