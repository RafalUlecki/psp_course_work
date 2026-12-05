import { getCompare } from "@/src/lib/domains/compare/getCompare";
import { withRateLimit } from "@/src/lib/platform/rateLimit/rateLimit";

export const GET = async (request: Request): Promise<Response> =>
  withRateLimit({
    request,
    handler: async () => {
      const url = new URL(request.url);
      const result = await getCompare({ searchParams: url.searchParams });

      return Response.json(result.body, { status: result.status });
    },
  });