import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  addWatchlistPlayer,
  fetchWatchlist,
  removeWatchlistPlayer,
} from "./fetchWatchlist";

export const WATCHLIST_QUERY_KEY = ["watchlist"] as const;

interface UseWatchlistQueryProps {
  enabled: boolean;
}

export const useWatchlistQuery = (props: UseWatchlistQueryProps) => {
  const { enabled } = props;

  return useQuery({
    queryKey: WATCHLIST_QUERY_KEY,
    queryFn: () => fetchWatchlist(),
    enabled,
    retry: false,
    refetchOnWindowFocus: false,
  });
};

interface UseWatchlistToggleProps {
  enabled: boolean;
}

export const useWatchlistToggle = (props: UseWatchlistToggleProps) => {
  const { enabled } = props;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (mutationProps: {
      playerId: number;
      watched: boolean;
    }) => {
      const { playerId, watched } = mutationProps;

      if (watched) {
        await removeWatchlistPlayer({ playerId });
        return;
      }

      await addWatchlistPlayer({ playerId });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: WATCHLIST_QUERY_KEY });
    },
  });
};