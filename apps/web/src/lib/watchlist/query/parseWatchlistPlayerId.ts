import { parseJsonObject } from "psp_course_work/shared/http/parseJsonObject";
import { okFailure, okSuccess } from "psp_course_work/shared/result/okResult";
import { z } from "zod";

import { firstZodErrorMessage } from "../../zod/firstZodIssueMessage";
import {
  INVALID_JSON_BODY_ERROR,
  INVALID_PLAYER_ID_ERROR,
  MISSING_PLAYER_ID_ERROR,
} from "../errors";
import type {
  ParseWatchlistPlayerIdBodyProps,
  ParseWatchlistPlayerIdQueryProps,
  ParseWatchlistPlayerIdResult,
} from "../types/parseWatchlistPlayerId";

const playerIdNumberSchema = z.coerce
  .number({ error: INVALID_PLAYER_ID_ERROR })
  .int(INVALID_PLAYER_ID_ERROR)
  .positive(INVALID_PLAYER_ID_ERROR);

const toPlayerIdResult = (
  playerIdRaw: string | number,
): ParseWatchlistPlayerIdResult => {
  const parsed = playerIdNumberSchema.safeParse(playerIdRaw);

  if (!parsed.success) {
    return okFailure(
      firstZodErrorMessage(parsed.error, INVALID_PLAYER_ID_ERROR),
    );
  }

  return okSuccess({ playerId: parsed.data });
};

interface JsonPlayerIdBody {
  playerId?: string | number | boolean | null;
}

export const parseWatchlistPlayerIdBody = (
  props: ParseWatchlistPlayerIdBodyProps,
): ParseWatchlistPlayerIdResult => {
  const { bodyText } = props;
  const trimmed = bodyText.trim();

  if (trimmed === "") {
    return okFailure(MISSING_PLAYER_ID_ERROR);
  }

  const parsedJson = parseJsonObject<JsonPlayerIdBody>(trimmed);

  if (parsedJson === null) {
    return okFailure(INVALID_JSON_BODY_ERROR);
  }

  if (parsedJson.playerId === undefined || parsedJson.playerId === null) {
    return okFailure(MISSING_PLAYER_ID_ERROR);
  }

  if (
    typeof parsedJson.playerId !== "string" &&
    typeof parsedJson.playerId !== "number"
  ) {
    return okFailure(INVALID_PLAYER_ID_ERROR);
  }

  return toPlayerIdResult(parsedJson.playerId);
};

export const parseWatchlistPlayerIdQuery = (
  props: ParseWatchlistPlayerIdQueryProps,
): ParseWatchlistPlayerIdResult => {
  const { searchParams } = props;
  const raw = searchParams.get("playerId");

  if (raw === null || raw.trim() === "") {
    return okFailure(MISSING_PLAYER_ID_ERROR);
  }

  return toPlayerIdResult(raw.trim());
};
