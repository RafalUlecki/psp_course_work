import { okFailure, okSuccess } from "hoverate/shared/result/okResult";
import { z } from "zod";

import { firstZodErrorMessage } from "../../../platform/zod/firstZodIssueMessage";
import {
  INVALID_WATCHLIST_ITEM_ID_ERROR,
  MISSING_WATCHLIST_ITEM_ID_ERROR,
} from "../errors";
import type {
  ParseWatchlistItemIdQueryProps,
  ParseWatchlistItemIdResult,
} from "../types/parseWatchlistItemId";

const itemIdNumberSchema = z.coerce
  .number({ error: INVALID_WATCHLIST_ITEM_ID_ERROR })
  .int(INVALID_WATCHLIST_ITEM_ID_ERROR)
  .positive(INVALID_WATCHLIST_ITEM_ID_ERROR);

export const parseWatchlistItemIdQuery = (
  props: ParseWatchlistItemIdQueryProps,
): ParseWatchlistItemIdResult => {
  const { searchParams } = props;
  const raw = searchParams.get("id");

  if (raw === null || raw.trim() === "") {
    return okFailure(MISSING_WATCHLIST_ITEM_ID_ERROR);
  }

  const parsed = itemIdNumberSchema.safeParse(raw.trim());

  if (!parsed.success) {
    return okFailure(
      firstZodErrorMessage(parsed.error, INVALID_WATCHLIST_ITEM_ID_ERROR),
    );
  }

  return okSuccess({ id: parsed.data });
};
