import { handleListClientWatchlistsRequest } from "@/src/lib/domains/clients/handleListClientWatchlistsRequest";
import { createSessionApiRouteHandlers } from "@/src/lib/platform/http/sessionApiRoute";

const clientWatchlistsHandlers = createSessionApiRouteHandlers({
  allowMethods: "GET, OPTIONS",
  httpMethods: ["GET"],
  handle: async (context) =>
    handleListClientWatchlistsRequest({ auth: context.auth }),
});

export const OPTIONS = clientWatchlistsHandlers.OPTIONS;
export const GET = clientWatchlistsHandlers.GET;