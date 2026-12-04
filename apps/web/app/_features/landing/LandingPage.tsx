"use client";

import Link from "next/link";
import type { ReactElement } from "react";

import {
  LANDING_HERO_HEADLINE,
  LANDING_HERO_SUBLINE,
  LANDING_HOW_IT_WORKS_STEPS,
  LANDING_SCOPE_LINE,
} from "@/src/lib/landingWeb/landingPageContent";

import { MarketingNav } from "../marketing/MarketingNav";
import { LandingDemoHitRateCard } from "./LandingDemoHitRateCard";
import {
  HeroCardWrap,
  HeroCopy,
  HeroHeadline,
  HeroScopeLine,
  HeroSection,
  HeroSubline,
  HowItWorksInner,
  HowItWorksSection,
  HowItWorksTitle,
  LandingMain,
  LandingPageShell,
  StepBody,
  StepCard,
  StepIndex,
  StepsGrid,
  StepTitle,
} from "./styles/landingPageStyles";

const BETSSON_HOME_URL = "https://betsson.lt";

export const LandingPage = (): ReactElement => {
  return (
    <LandingPageShell data-prophover-landing="">
      <MarketingNav />
      <LandingMain>
        <HeroSection data-prophover-landing-hero="">
          <HeroCopy>
            <HeroHeadline data-prophover-landing-headline="">
              {LANDING_HERO_HEADLINE}
            </HeroHeadline>
            <HeroSubline data-prophover-landing-subline="">
              {LANDING_HERO_SUBLINE}
            </HeroSubline>
            <HeroScopeLine data-prophover-landing-scope="">
              {LANDING_SCOPE_LINE.replace("betsson.lt", "").trimEnd()}{" "}
              <Link href={BETSSON_HOME_URL}>betsson.lt</Link>
            </HeroScopeLine>
          </HeroCopy>
          <HeroCardWrap>
            <LandingDemoHitRateCard />
          </HeroCardWrap>
        </HeroSection>

        <HowItWorksSection id="how-it-works" data-prophover-landing-how-it-works="">
          <HowItWorksInner>
            <HowItWorksTitle id="how-it-works-heading">How it works</HowItWorksTitle>
            <StepsGrid aria-labelledby="how-it-works-heading">
              {LANDING_HOW_IT_WORKS_STEPS.map((step, index) => (
                <StepCard key={step.title}>
                  <StepIndex aria-hidden="true">{index + 1}</StepIndex>
                  <StepTitle>{step.title}</StepTitle>
                  <StepBody>{step.body}</StepBody>
                </StepCard>
              ))}
            </StepsGrid>
          </HowItWorksInner>
        </HowItWorksSection>
      </LandingMain>
    </LandingPageShell>
  );
};