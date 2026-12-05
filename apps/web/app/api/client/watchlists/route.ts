import { handleListClientWatchlistsRequest } from "@/src/lib/clients/handleListClientWatchlistsRequest";
import { createSessionApiRouteHandlers } from "@/src/lib/http/sessionApiRoute";

const clientWatchlistsHandlers = createSessionApiRouteHandlers({
  allowMethods: "GET, OPTIONS",
  httpMethods: ["GET"],
  handle: async (context) =>
    handleListClientWatchlistsRequest({ auth: context.auth }),
});

export const OPTIONS = clientWatchlistsHandlers.OPTIONS;
export const GET = clientWatchlistsHandlers.GET;