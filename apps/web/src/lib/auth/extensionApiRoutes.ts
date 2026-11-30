/** API paths called from the Chrome extension background worker (not the web sign-in tab). */
export const EXTENSION_API_ROUTES: readonly string[] = [
  "/api/hit-rate",
  "/api/watchlist",
  "/api/auth/revoke",
  "/api/me",
];