import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { EXTENSION_API_ROUTES } from "../extension/extensionApiRoutes";
import { isPublicApiRoute, PUBLIC_API_ROUTES } from "./publicApiRoutes";

const apiRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../../../app/api",
);

const collectRouteFiles = (dir: string): string[] => {
  const files: string[] = [];

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectRouteFiles(fullPath));
      continue;
    }
    if (entry.name === "route.ts") {
      files.push(fullPath);
    }
  }

  return files;
};

const toApiPath = (file: string): string => {
  const relative = path.relative(apiRoot, file).replaceAll("\\", "/");
  return `/api/${relative.replace(/\/route\.ts$/, "")}`;
};

describe("API route auth guard", () => {
  it("should list every public API route explicitly", () => {
    assert.deepEqual(PUBLIC_API_ROUTES, [
      "/api/auth/login",
      "/api/auth/register",
      "/api/auth/refresh",
      "/api/accuracy",
      "/api/compare",
    ]);
  });

  it("should require requireAuth or a PUBLIC_API_ROUTES entry for every API route", () => {
    const unguarded = collectRouteFiles(apiRoot)
      .filter((file) => {
        const pathname = toApiPath(file);
        if (isPublicApiRoute({ pathname })) {
          return false;
        }
        const source = readFileSync(file, "utf8");
        const guarded =
          source.includes("requireAuth") ||
          source.includes("guardExtensionApiAccess") ||
          source.includes("guardWatchlistApiAccess") ||
          source.includes("createSessionApiRouteHandlers") ||
          source.includes("createExtensionApiRouteHandlers") ||
          source.includes("guardExtensionApiFromRequest");
        return !guarded;
      })
      .map(toApiPath);

    assert.deepEqual(unguarded, []);
  });

  it("should require guardExtensionApiAccess on every extension API route", () => {
    const watchlistUsesWebGuard = (source: string): boolean =>
      source.includes("guardWatchlistApiAccess");

    const missing = EXTENSION_API_ROUTES.filter((pathname) => {
      const relative = pathname.replace(/^\/api\//, "");
      const file = path.join(apiRoot, relative, "route.ts");
      if (!existsSync(file)) {
        return false;
      }
      const source = readFileSync(file, "utf8");
      if (watchlistUsesWebGuard(source)) {
        return false;
      }
      return (
        !source.includes("guardExtensionApiAccess") &&
        !source.includes("createExtensionApiRouteHandlers") &&
        !source.includes("guardExtensionApiFromRequest")
      );
    });

    assert.deepEqual(missing, []);
  });
});
