"use client";

import { resolveHitRateThresholdFill } from "psp_course_work/shared/design/resolveHitRateThresholdFill";
import type { ReactElement } from "react";

import { LANDING_DEMO_HIT_RATE_CARD } from "@/src/lib/landingWeb/landingPageContent";

import {
  HeroRow,
  HitRateBadge,
  HitsFraction,
  HitStripCell,
  HitStripRow,
  PlayerCard,
  PlayerName,
  PropMeta,
  WindowLabel,
} from "../compare/styles/comparePageStyles";

export const LandingDemoHitRateCard = (): ReactElement => {
  const demo = LANDING_DEMO_HIT_RATE_CARD;
  const thresholdFill = resolveHitRateThresholdFill(demo.hitRatePercent);
  const demoSummary = `${demo.hitRatePercent}% hit rate, ${demo.hits} of ${demo.n} games over the line`;

  return (
    <PlayerCard
      data-prophover-landing-demo-card=""
      aria-label={`Example hit rate card for ${demo.playerName}. ${demoSummary}`}
    >
      <PlayerName data-prophover-landing-demo-player="">{demo.playerName}</PlayerName>
      <PropMeta data-prophover-landing-demo-prop="">{demo.propLabel}</PropMeta>
      <HeroRow data-prophover-landing-demo-hero="">
        <HitRateBadge $fill={thresholdFill} aria-hidden="true">
          {demo.hitRatePercent}%
        </HitRateBadge>
        <div>
          <HitsFraction data-prophover-landing-demo-hits="">
            {demo.hits}/{demo.n}
          </HitsFraction>
          <WindowLabel>Last {demo.lastN} games</WindowLabel>
        </div>
      </HeroRow>
      <HitStripRow data-prophover-landing-demo-hit-strip="" aria-hidden="true">
        {demo.gameOutcomes.map((state, index) => (
          <HitStripCell key={`landing-demo-${index}`} $state={state} />
        ))}
      </HitStripRow>
    </PlayerCard>
  );
};