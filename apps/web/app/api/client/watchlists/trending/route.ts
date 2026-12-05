import { handleTrendingWatchlistsRequest } from "@/src/lib/clients/handleTrendingWatchlistsRequest";
import { createSessionApiRouteHandlers } from "@/src/lib/http/sessionApiRoute";

const trendingHandlers = createSessionApiRouteHandlers({
  allowMethods: "GET, OPTIONS",
  httpMethods: ["GET"],
  handle: async (context) =>
    handleTrendingWatchlistsRequest({
      auth: context.auth,
      searchParams: context.url.searchParams,
    }),
});

export const OPTIONS = trendingHandlers.OPTIONS;
export const GET = trendingHandlers.GET;