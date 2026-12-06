import {
  buildExtensionCorsHeaders,
  guardExtensionApiFromRequest,
  jsonHttpResponse,
} from "@/src/lib/platform/http/extensionApiRoute";
import { handleHitRateRequest } from "@/src/lib/domains/hitRate/handleHitRateRequest";
import {
  logShownPrediction,
  shouldLogHitRatePrediction,
} from "@/src/lib/domains/predictionLog/logShownPrediction";
import { isGuardExtensionApiAccessOk } from "@/src/lib/platform/auth/extension/requireExtensionClient";
import { withRateLimit } from "@/src/lib/platform/rateLimit/rateLimit";

const hitRateCorsHeaders = buildExtensionCorsHeaders({
  allowMethods: "GET, OPTIONS",
});

export const OPTIONS = async (): Promise<Response> =>
  new Response(null, { status: 204, headers: hitRateCorsHeaders });

export const GET = async (request: Request): Promise<Response> =>
  withRateLimit({
    request,
    responseHeaders: hitRateCorsHeaders,
    handler: async () => {
      const url = new URL(request.url);
      const auth = await guardExtensionApiFromRequest(request, url);

      if (!isGuardExtensionApiAccessOk(auth)) {
        return jsonHttpResponse(auth, hitRateCorsHeaders);
      }

      const result = await handleHitRateRequest({
        searchParams: url.searchParams,
        auth,
      });

      if (
        result.status === 200 &&
        result.body.n > 0 &&
        !auth.skipped &&
        shouldLogHitRatePrediction(url.searchParams)
      ) {
        void logShownPrediction({
          userId: auth.userId,
          body: result.body,
          shownAt: new Date(),
        });
      }

      return jsonHttpResponse(result, hitRateCorsHeaders);
    },
  });