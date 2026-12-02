import type { AccuracyResponse } from "../accuracy/types/api";

export type FetchAccuracyResult =
  | { ok: true; data: AccuracyResponse }
  | { ok: false; kind: "network" | "bad_response"; status?: number };

interface FetchAccuracyProps {
  from: string;
  to: string;
  fetchImpl?: typeof fetch;
}

export const fetchAccuracy = async (
  props: FetchAccuracyProps,
): Promise<FetchAccuracyResult> => {
  const { from, to, fetchImpl = fetch } = props;
  const query = new URLSearchParams({ from, to });

  let response: Response;

  try {
    response = await fetchImpl(`/api/accuracy?${query.toString()}`);
  } catch {
    return { ok: false, kind: "network" };
  }

  if (!response.ok) {
    return { ok: false, kind: "bad_response", status: response.status };
  }

  const data = (await response.json()) as AccuracyResponse;
  return { ok: true, data };
};