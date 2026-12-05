export enum AuthFlowQueryParam {
  ext = "ext",
  state = "state",
  extId = "extId",
  next = "next",
}

export type AuthFlowQueryParamName = `${AuthFlowQueryParam}`;