import {
  guardExtensionApiAccess,
  isGuardExtensionApiAccessOk,
} from "../auth/extension/requireExtensionClient";
import {
  HOVERATE_EXTENSION_KEY_HEADER,
  HOVERATE_EXTENSION_ORIGIN_HEADER,
} from "../auth/extension/types/requireExtensionClient";
import type { RequireAuthSuccess } from "../auth/session/types/requireAuth";
import type { GuardExtensionApiAccessResult } from "../auth/extension/types/requireExtensionClient";
import { withRateLimit } from "../rateLimit/rateLimit";

export const extensionApiAllowHeaders = (props: {
  includeContentType?: boolean;
}): string => {
  const { includeContentType = false } = props;
  const base = `Authorization, ${HOVERATE_EXTENSION_KEY_HEADER}, ${HOVERATE_EXTENSION_ORIGIN_HEADER}`;

  if (includeContentType) {
    return `${base}, Content-Type`;
  }

  return base;
};

export const buildExtensionCorsHeaders = (props: {
  allowMethods: string;
  includeContentType?: boolean;
}): Record<string, string> => ({
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": props.allowMethods,
  "Access-Control-Allow-Headers": extensionApiAllowHeaders({
    includeContentType: props.includeContentType,
  }),
});

export const guardExtensionApiFromRequest = (
  request: Request,
  url: URL,
): Promise<GuardExtensionApiAccessResult> =>
  guardExtensionApiAccess({
    authorizationHeader: request.headers.get("authorization"),
    hoverateKeyHeader: request.headers.get(HOVERATE_EXTENSION_KEY_HEADER),
    originHeader: request.headers.get("origin"),
    extensionOriginHeader: request.headers.get(HOVERATE_EXTENSION_ORIGIN_HEADER),
    now: new Date(),
    method: request.method,
    pathname: url.pathname,
  });

export interface JsonHttpPayload {
  status: number;
  body: unknown;
}

export const jsonHttpResponse = (
  result: JsonHttpPayload,
  corsHeaders: Record<string, string>,
): Response =>
  Response.json(result.body, {
    status: result.status,
    headers: corsHeaders,
  });

export interface ExtensionApiHandleContext {
  request: Request;
  url: URL;
  auth: RequireAuthSuccess;
  bodyText: string;
}

export interface CreateExtensionApiRoutesProps {
  allowMethods: string;
  includeContentType?: boolean;
  httpMethods: readonly ("GET" | "POST" | "DELETE" | "PATCH")[];
  guard?: (
    request: Request,
    url: URL,
  ) => Promise<GuardExtensionApiAccessResult>;
  handle: (context: ExtensionApiHandleContext) => Promise<JsonHttpPayload>;
}

export const createExtensionApiRouteHandlers = (
  props: CreateExtensionApiRoutesProps,
): Record<string, (request: Request) => Promise<Response>> => {
  const corsHeaders = buildExtensionCorsHeaders({
    allowMethods: props.allowMethods,
    includeContentType: props.includeContentType,
  });

  const run = async (request: Request): Promise<Response> =>
    withRateLimit({
      request,
      responseHeaders: corsHeaders,
      handler: async () => {
        const url = new URL(request.url);
        const guard = props.guard ?? guardExtensionApiFromRequest;
        const auth = await guard(request, url);

        if (!isGuardExtensionApiAccessOk(auth)) {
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