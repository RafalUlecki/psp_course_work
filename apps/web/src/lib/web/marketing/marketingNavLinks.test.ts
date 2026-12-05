import assert from "node:assert/strict";
import test from "node:test";

import {
  MARKETING_NAV_COMPARE_HREF,
  MARKETING_NAV_SECONDARY_LINK_HREFS,
  MARKETING_NAV_SIGN_IN_HREF,
  MARKETING_NAV_WATCHLIST_HREF,
} from "./marketingNavLinks";

test("should include compare and watchlist among secondary marketing nav hrefs when links are defined", () => {
  assert.deepEqual(MARKETING_NAV_SECONDARY_LINK_HREFS, [
    MARKETING_NAV_COMPARE_HREF,
    MARKETING_NAV_WATCHLIST_HREF,
  ]);
});

test("should keep sign-in on the auth route when marketing nav links are defined", () => {
  assert.equal(MARKETING_NAV_SIGN_IN_HREF, "/auth/sign-in");
});

test("should point watchlist nav at the watchlist page when marketing nav links are defined", () => {
  assert.equal(MARKETING_NAV_WATCHLIST_HREF, "/watchlist");
});