import { isRequireAuthOk, requireAuth } from "../auth/session/requireAuth";
import type { RequireAuthSuccess } from "../auth/session/types/requireAuth";
import { withRateLimit } from "../rateLimit/rateLimit";

import type { JsonHttpPayload } from "./extensionApiRoute";
import { jsonHttpResponse } from "./extensionApiRoute";

export const buildSessionCorsHeaders = (props: {
  allowMethods: string;
}): Record<string, string> => ({
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": props.allowMethods,
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
});

export interface SessionApiHandleContext {
  request: Request;
  url: URL;
  auth: RequireAuthSuccess;
  bodyText: string;
}

export interface CreateSessionApiRoutesProps {
  allowMethods: string;
  httpMethods: readonly ("GET" | "POST" | "DELETE" | "PATCH")[];
  handle: (context: SessionApiHandleContext) => Promise<JsonHttpPayload>;
}

export const createSessionApiRouteHandlers = (
  props: CreateSessionApiRoutesProps,
): Record<string, (request: Request) => Promise<Response>> => {
  const corsHeaders = buildSessionCorsHeaders({
    allowMethods: props.allowMethods,
  });

  const run = async (request: Request): Promise<Response> =>
    withRateLimit({
      request,
      responseHeaders: corsHeaders,
      handler: async () => {
        const url = new URL(request.url);
        const auth = await requireAuth({
          authorizationHeader: request.headers.get("authorization"),
          now: new Date(),
          method: request.method,
          pathname: url.pathname,
          authRequired: true,
        });

        if (!isRequireAuthOk(auth)) {
          return jsonHttpResponse(auth, corsHeaders);
        }

        const bodyText = await request.text();
        const result = await props.handle({
          request,
          url,
          auth,
          bodyText,
        });

        return jsonHttpResponse(result, corsHeaders);
      },
    });

  const handlers: Record<string, (request: Request) => Promise<Response>> = {
    OPTIONS: async (request: Request): Promise<Response> => {
      void request;
      return new Response(null, { status: 204, headers: corsHeaders });
    },
  };

  for (const method of props.httpMethods) {
    handlers[method] = run;
  }

  return handlers;
};