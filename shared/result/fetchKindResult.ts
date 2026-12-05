export interface FetchNetworkFailure {
  ok: false;
  kind: "network";
}

export interface FetchBadResponseFailure {
  ok: false;
  kind: "bad_response";
  status: number;
}

export const fetchNetworkFailure = (): FetchNetworkFailure => ({
  ok: false,
  kind: "network",
});

export const fetchBadResponseFailure = (
  status: number,
): FetchBadResponseFailure => ({
  ok: false,
  kind: "bad_response",
  status,
});