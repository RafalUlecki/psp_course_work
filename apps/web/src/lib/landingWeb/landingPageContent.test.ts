import assert from "node:assert/strict";
import test from "node:test";

import {
  LANDING_DEMO_HIT_RATE_CARD,
  LANDING_HERO_HEADLINE,
  LANDING_HERO_SUBLINE,
  LANDING_HOW_IT_WORKS_STEPS,
  LANDING_SCOPE_LINE,
} from "./landingPageContent";

test("should use the brand hero headline when landingPageContent is defined", () => {
  assert.equal(LANDING_HERO_HEADLINE, "Hover any line. See the hit rate.");
});

test("should list exactly three how-it-works steps when landingPageContent is defined", () => {
  assert.equal(LANDING_HOW_IT_WORKS_STEPS.length, 3);
});

test("should limit the scope line to NBA points on betsson.lt when landingPageContent is defined", () => {
  assert.match(LANDING_SCOPE_LINE, /NBA points props/);
  assert.match(LANDING_SCOPE_LINE, /betsson\.lt/);
  assert.doesNotMatch(LANDING_SCOPE_LINE, /watchlist/i);
});

test("should align demo hit strip length with n when landing demo card model is defined", () => {
  assert.equal(
    LANDING_DEMO_HIT_RATE_CARD.gameOutcomes.length,
    LANDING_DEMO_HIT_RATE_CARD.n,
  );
});

test("should keep hero copy on betsson.lt when landingPageContent is defined", () => {
  assert.match(LANDING_HERO_SUBLINE, /betsson\.lt/);
});

test("should use Hoverate in hero subline when landingPageContent is defined", () => {
  assert.match(LANDING_HERO_SUBLINE, /Hoverate/);
});