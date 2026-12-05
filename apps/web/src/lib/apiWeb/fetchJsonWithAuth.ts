import { JSON_REQUEST_HEADERS } from "psp_course_work/shared/http/jsonRequest";
import { fetchNetworkFailure } from "psp_course_work/shared/result/fetchKindResult";

import { fetchWithAuthToken } from "../authWeb/fetchWithAuthToken";

import type { FetchJsonApiResult } from "./fetchJsonApiResult";
import {
  readEmptySuccessFromResponse,
  readJsonSuccessFromResponse,
} from "./readJsonSuccessFromResponse";

export interface FetchJsonAuthGetProps {
  path: string;
  query?: URLSearchParams;
}

export const fetchJsonAuthGet = async <T>(
  props: FetchJsonAuthGetProps,
): Promise<FetchJsonApiResult<T>> => {
  const { path, query } = props;
  const input = query === undefined ? path : `${path}?${query.toString()}`;

  let response: Response;

  try {
    response = await fetchWithAuthToken({
      input,
      init: { method: "GET" },
    });
  } catch {
    return fetchNetworkFailure();
  }

  return readJsonSuccessFromResponse<T>(response);
};

export interface FetchJsonAuthPatchProps {
  path: string;
  body: object;
}

export const fetchJsonAuthPatch = async <T>(
  props: FetchJsonAuthPatchProps,
): Promise<FetchJsonApiResult<T>> => {
  const { path, body } = props;

  let response: Response;

  try {
    response = await fetchWithAuthToken({
      input: path,
      init: {
        method: "PATCH",
        headers: JSON_REQUEST_HEADERS,
        body: JSON.stringify(body),
      },
    });
  } catch {
    return fetchNetworkFailure();
  }

  return readJsonSuccessFromResponse<T>(response);
};

export interface FetchJsonAuthDeleteProps {
  path: string;
  query?: URLSearchParams;
}

export const fetchJsonAuthDelete = async (
  props: FetchJsonAuthDeleteProps,
): Promise<FetchJsonApiResult<undefined>> => {
  const { path, query } = props;
  const input = query === undefined ? path : `${path}?${query.toString()}`;

  let response: Response;

  try {
    response = await fetchWithAuthToken({
      input,
      init: { method: "DELETE" },
    });
  } catch {
    return fetchNetworkFailure();
  }

  return readEmptySuccessFromResponse(response);
};