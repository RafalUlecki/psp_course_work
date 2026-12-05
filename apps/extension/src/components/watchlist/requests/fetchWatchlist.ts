import { sendRuntimeMessage } from "../../../runtime/sendRuntimeMessage";
import { WATCHLIST_REQUEST_MESSAGE } from "../../../lib/genericProp/constants/genericPropConstants";
import type {
  WatchlistListBody,
  WatchlistRequestMessage,
  WatchlistRequestResponse,
  WatchlistRequestSuccess,
} from "../../../lib/genericProp/types/watchlistMessage";

const isListSuccess = (
  response: WatchlistRequestResponse,
): response is WatchlistRequestSuccess & { body: WatchlistListBody } => {
  if (!response.ok) {
    return false;
  }

  return "items" in response.body;
};

const sendWatchlistMessage = async (
  message: WatchlistRequestMessage,
): Promise<WatchlistRequestResponse> => {
  const response =
    await sendRuntimeMessage<WatchlistRequestResponse>(message);

  if (response === null) {
    return { ok: false };
  }

  return response;
};

export const fetchWatchlist = async (): Promise<WatchlistListBody> => {
  const response = await sendWatchlistMessage({
    type: WATCHLIST_REQUEST_MESSAGE,
    method: "GET",
  });

  if (!isListSuccess(response)) {
    if (!response.ok && response.unauthorized) {
      throw new Error("Unauthorized");
    }
    throw new Error("Watchlist request failed");
  }

  return response.body;
};

export const addWatchlistPlayer = async (props: {
  playerId: number;
}): Promise<void> => {
  const { playerId } = props;
  const response = await sendWatchlistMessage({
    type: WATCHLIST_REQUEST_MESSAGE,
    method: "POST",
    playerId,
  });

  if (!response.ok) {
    throw new Error("Watchlist add failed");
  }
};

export const removeWatchlistPlayer = async (props: {
  playerId: number;
}): Promise<void> => {
  const { playerId } = props;
  const response = await sendWatchlistMessage({
    type: WATCHLIST_REQUEST_MESSAGE,
    method: "DELETE",
    playerId,
  });

  if (!response.ok) {
    throw new Error("Watchlist remove failed");
  }
};