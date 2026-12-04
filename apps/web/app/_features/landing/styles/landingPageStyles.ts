"use client";

import styled from "styled-components";

export const LandingPageShell = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: ${(props) => props.theme.background};
  color: ${(props) => props.theme.foreground};
`;

export const LandingMain = styled.main`
  flex: 1;
`;

export const HeroSection = styled.section`
  max-width: 1080px;
  margin: 0 auto;
  padding: 48px 20px 56px;
  display: grid;
  grid-template-columns: 1fr;
  gap: 40px;
  align-items: center;

  @media (min-width: 900px) {
    grid-template-columns: minmax(0, 1fr) minmax(280px, ${(props) => props.theme.cardWidth});
    gap: 48px;
    padding-top: 64px;
    padding-bottom: 72px;
  }
`;

export const HeroCopy = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const HeroHeadline = styled.h1`
  margin: 0;
  font-family: ${(props) => props.theme.fontDisplay};
  font-size: clamp(2rem, 4vw, 2.75rem);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.03em;
`;

export const HeroSubline = styled.p`
  margin: 0;
  max-width: 36rem;
  font-size: 1.0625rem;
  line-height: 1.55;
  color: ${(props) => props.theme.mutedForeground};
`;

export const HeroScopeLine = styled.p`
  margin: 8px 0 0;
  font-size: 0.875rem;
  font-weight: 500;
  color: ${(props) => props.theme.mutedForeground};

  a {
    color: ${(props) => props.theme.foreground};
    font-weight: 600;
    text-underline-offset: 2px;
  }

  a:focus-visible {
    outline: 2px solid ${(props) => props.theme.primary};
    outline-offset: 2px;
  }
`;

export const HeroCardWrap = styled.div`
  justify-self: center;
  width: 100%;
  max-width: ${(props) => props.theme.cardWidth};
`;

export const HowItWorksSection = styled.section`
  border-top: 1px solid ${(props) => props.theme.border};
  background: ${(props) => props.theme.muted};
`;

export const HowItWorksInner = styled.div`
  max-width: 1080px;
  margin: 0 auto;
  padding: 48px 20px 64px;
`;

export const HowItWorksTitle = styled.h2`
  margin: 0 0 28px;
  font-family: ${(props) => props.theme.fontDisplay};
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: -0.02em;
`;

export const StepsGrid = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;

  @media (min-width: 720px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }
`;

export const StepCard = styled.li`
  margin: 0;
  padding: 20px;
  border-radius: ${(props) => props.theme.radius};
  border: 1px solid ${(props) => props.theme.border};
  background: ${(props) => props.theme.paper};
  box-shadow: ${(props) => props.theme.shadowCard};
`;

export const StepIndex = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-bottom: 12px;
  border-radius: ${(props) => props.theme.radiusPill};
  background: ${(props) => props.theme.primary};
  color: ${(props) => props.theme.paper};
  font-family: ${(props) => props.theme.fontMono};
  font-size: 0.8125rem;
  font-weight: 700;
`;

export const StepTitle = styled.h3`
  margin: 0 0 8px;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.35;
`;

export const StepBody = styled.p`
  margin: 0;
  font-size: 0.9375rem;
  line-height: 1.5;
  color: ${(props) => props.theme.mutedForeground};
`;