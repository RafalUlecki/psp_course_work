import { type ReactElement, type SyntheticEvent } from "react";

import {
  useWatchlistQuery,
  useWatchlistToggle,
} from "./requests/useWatchlistQuery";
import { isPlayerOnWatchlist } from "./utils/isPlayerOnWatchlist";
import { StarButton } from "./watchlistStyles";

interface WatchlistStarProps {
  playerId: string;
  watchlistEnabled: boolean;
}

const stop = (event: SyntheticEvent): void => {
  event.stopPropagation();
};

export const WatchlistStar = (props: WatchlistStarProps): ReactElement => {
  const { playerId, watchlistEnabled } = props;
  const query = useWatchlistQuery({ enabled: watchlistEnabled });
  const toggle = useWatchlistToggle({ enabled: watchlistEnabled });
  const numericPlayerId = Number(playerId);
  const watched =
    query.data === undefined
      ? false
      : isPlayerOnWatchlist({
          items: query.data.items,
          playerId: numericPlayerId,
        });

  return (
    <StarButton
      type="button"
      data-prophover-watchlist-star=""
      data-prophover-watched={watched ? "true" : "false"}
      aria-label={watched ? "Remove from watchlist" : "Add to watchlist"}
      aria-pressed={watched}
      $watched={watched}
      disabled={!watchlistEnabled || query.isPending || toggle.isPending}
      onClick={(event) => {
        event.preventDefault();
        stop(event);
        if (!Number.isInteger(numericPlayerId) || numericPlayerId <= 0) {
          return;
        }
        toggle.mutate({ playerId: numericPlayerId, watched });
      }}
      onMouseDown={stop}
      onPointerDown={stop}
    >
      {watched ? "★" : "☆"}
    </StarButton>
  );
};