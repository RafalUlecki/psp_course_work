import styled, { createGlobalStyle, css, keyframes } from "styled-components";

import { designTokens } from "psp_course_work/shared/design/tokens";
import type { HitRateThresholdFill } from "psp_course_work/shared/design/resolveHitRateThresholdFill";

export const HitRateCardGlobalStyle = createGlobalStyle`
  :host {
    all: initial;

    --ph-background: ${(props) => props.theme.background};
    --ph-foreground: ${(props) => props.theme.foreground};
    --ph-muted: ${(props) => props.theme.muted};
    --ph-muted-foreground: ${(props) => props.theme.mutedForeground};
    --ph-border: ${(props) => props.theme.border};
    --ph-primary: ${(props) => props.theme.primary};
    --ph-success: ${(props) => props.theme.success};
    --ph-destructive: ${(props) => props.theme.destructive};
    --ph-radius: ${(props) => props.theme.radius};
    --ph-font-sans: ${(props) => props.theme.fontSans};
    --ph-font-mono: ${(props) => props.theme.fontMono};
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }
`;

export const CardAnchor = styled.div`
  position: fixed;
  z-index: 2147483647;
  pointer-events: auto;
  padding-top: ${(props) => props.theme.spacingSm};
  font-family: ${(props) => props.theme.fontSans};
  font-size: 14px;
  line-height: 1.4;
  color: ${(props) => props.theme.foreground};
  -webkit-font-smoothing: antialiased;
`;

interface PanelStateProps {
  $isError?: boolean;
}

export const Panel = styled.div<PanelStateProps>`
  background: ${(props) => props.theme.background};
  color: ${(props) => props.theme.foreground};
  border: 1px solid
    ${(props) =>
      props.$isError ? props.theme.destructive : props.theme.border};
  border-radius: ${(props) => props.theme.radius};
  box-shadow: ${(props) => props.theme.shadowCard};
  padding: ${(props) => props.theme.spacingLg};
  display: flex;
  flex-direction: column;
  gap: ${(props) => props.theme.spacingMd};
  width: ${(props) => props.theme.cardWidth};
  max-width: calc(100vw - 16px);
`;

export const TopRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${(props) => props.theme.spacingSm};
`;

export const HeaderStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

export const PlayerName = styled.div`
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
  color: ${(props) => props.theme.foreground};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const PropMeta = styled.div`
  font-family: ${(props) => props.theme.fontMono};
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.3;
  color: ${(props) => props.theme.mutedForeground};
  font-variant-numeric: tabular-nums;
`;

export const HitRateHeroRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${(props) => props.theme.spacingMd};
`;

interface HitRateBadgeProps {
  $fill: HitRateThresholdFill;
}

const badgeFill = (props: HitRateBadgeProps & { theme: { success: string; destructive: string; muted: string } }): string => {
  if (props.$fill === "success") {
    return props.theme.success;
  }
  if (props.$fill === "destructive") {
    return props.theme.destructive;
  }
  return props.theme.muted;
};

export const HitRateBadge = styled.div<HitRateBadgeProps>`
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 88px;
  padding: 6px 10px;
  border-radius: ${(props) => props.theme.radius};
  background: ${badgeFill};
  color: ${(props) => props.theme.foreground};
  font-family: ${(props) => props.theme.fontMono};
  font-size: 44px;
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
`;

export const HitRateMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

export const HitsFraction = styled.div`
  font-family: ${(props) => props.theme.fontMono};
  font-size: 14px;
  font-weight: 600;
  line-height: 1.25;
  color: ${(props) => props.theme.foreground};
  font-variant-numeric: tabular-nums;
`;

export const WindowLabel = styled.div`
  font-size: 12px;
  font-weight: 500;
  line-height: 1.25;
  color: ${(props) => props.theme.mutedForeground};
`;

export const StateMessage = styled.p`
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.35;
  color: ${(props) => props.theme.foreground};
`;

export const ErrorRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${(props) => props.theme.spacingSm};
`;

export const ErrorIcon = styled.span`
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid ${(props) => props.theme.destructive};
  color: ${(props) => props.theme.destructive};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
`;

export const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`;

export const ToggleRow = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  gap: 3px;
  padding: 3px;
  border-radius: ${(props) => props.theme.radiusPill};
  background: ${(props) => props.theme.muted};
  max-width: 100%;
`;

interface ToggleButtonProps {
  $selected: boolean;
}

export const ToggleButton = styled.button<ToggleButtonProps>`
  border: none;
  background: ${(props) =>
    props.$selected ? props.theme.primary : "transparent"};
  color: ${(props) =>
    props.$selected ? props.theme.paper : props.theme.foreground};
  padding: 6px 10px;
  border-radius: ${(props) => props.theme.radiusPill};
  font-family: inherit;
  font-size: 12px;
  font-weight: 550;
  line-height: 1.2;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;

  &:hover {
    color: ${(props) =>
      props.$selected ? props.theme.paper : props.theme.foreground};
  }

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.primary};
    outline-offset: 2px;
  }
`;

export const FilterSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const FilterHeading = styled.div`
  font-size: 11px;
  font-weight: 550;
  line-height: 1.2;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: ${(props) => props.theme.mutedForeground};
`;

export const LineControl = styled.label`
  display: flex;
  align-items: center;
  gap: ${(props) => props.theme.spacingMd};
  font-size: 12px;
  font-weight: 550;
  color: ${(props) => props.theme.mutedForeground};
`;

const sliderThumbStyles = css`
  &::-webkit-slider-thumb {
    appearance: none;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: ${(props: { theme: { paper: string; primary: string } }) =>
      props.theme.paper};
    border: 2px solid ${(props: { theme: { primary: string } }) =>
      props.theme.primary};
    cursor: pointer;
    margin-top: -6px;
  }

  &::-moz-range-thumb {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: ${(props: { theme: { paper: string; primary: string } }) =>
      props.theme.paper};
    border: 2px solid ${(props: { theme: { primary: string } }) =>
      props.theme.primary};
    cursor: pointer;
  }
`;

export const LineSlider = styled.input`
  flex: 1;
  min-width: 0;
  height: 4px;
  cursor: pointer;
  appearance: none;
  border-radius: ${(props) => props.theme.radiusPill};
  background: linear-gradient(
    to right,
    ${(props) => props.theme.primary} 0%,
    ${(props) => props.theme.primary} var(--ph-slider-fill, 50%),
    ${(props) => props.theme.muted} var(--ph-slider-fill, 50%),
    ${(props) => props.theme.muted} 100%
  );

  &::-webkit-slider-runnable-track {
    height: 4px;
    border-radius: ${(props) => props.theme.radiusPill};
    background: transparent;
  }

  &::-moz-range-track {
    height: 4px;
    border-radius: ${(props) => props.theme.radiusPill};
    background: transparent;
  }

  ${sliderThumbStyles}
`;

export const LineValue = styled.span`
  min-width: 2.75rem;
  text-align: right;
  font-family: ${(props) => props.theme.fontMono};
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: ${(props) => props.theme.foreground};
`;

export const SignInPanel = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: ${(props) => props.theme.spacingSm};
  padding: ${(props) => props.theme.spacingMd};
  border-radius: ${(props) => props.theme.radius};
  background: ${(props) => props.theme.muted};
`;

export const SignInTitle = styled.p`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
  color: ${(props) => props.theme.foreground};
`;

export const HelperText = styled.p`
  margin: 0;
  font-size: 12px;
  line-height: 1.35;
  color: ${(props) => props.theme.mutedForeground};
`;

export const SignInPlayerMeta = styled.div`
  font-family: ${(props) => props.theme.fontMono};
  font-size: 12.5px;
  font-weight: 500;
  color: ${(props) => props.theme.mutedForeground};
`;

export const SignInButton = styled.button`
  width: 100%;
  border: none;
  background: ${(props) => props.theme.primary};
  color: ${(props) => props.theme.paper};
  padding: 10px ${(props) => props.theme.spacingMd};
  border-radius: ${(props) => props.theme.radiusPill};
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.25;
  cursor: pointer;

  &:hover {
    opacity: 0.92;
  }

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.primary};
    outline-offset: 2px;
  }
`;

const shimmer = keyframes`
  0% { opacity: 0.55; }
  50% { opacity: 1; }
  100% { opacity: 0.55; }
`;

export const SkeletonBlock = styled.div<{ $width?: string; $height: string }>`
  width: ${(props) => props.$width ?? "100%"};
  height: ${(props) => props.$height};
  border-radius: 6px;
  background: ${(props) => props.theme.muted};
  animation: ${shimmer} 1.2s ease-in-out infinite;
`;

export const SkeletonHero = styled.div`
  display: flex;
  align-items: center;
  gap: ${(props) => props.theme.spacingMd};
`;

export const SkeletonMetaColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const GameLogSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${(props) => props.theme.spacingSm};
  min-height: 0;
`;

export const GameLogHeader = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: ${(props) => props.theme.spacingSm};
  font-family: ${(props) => props.theme.fontMono};
  font-size: 11px;
  font-weight: 550;
  line-height: 1.2;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: ${(props) => props.theme.mutedForeground};
`;

export const GameLogList = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 168px;
  max-height: 168px;
  overflow-y: auto;
  margin: 0 calc(-1 * ${(props) => props.theme.spacingXs});
  padding: 0 ${(props) => props.theme.spacingXs};
`;

export const GameLogRow = styled.div`
  display: grid;
  grid-template-columns: 44px 1fr auto 10px;
  align-items: center;
  gap: ${(props) => props.theme.spacingSm};
  padding: 6px 0;
  border-bottom: 1px dashed ${(props) => props.theme.gameLogRowDivider};

  &:last-child {
    border-bottom: none;
  }
`;

export const GameLogDate = styled.span`
  font-family: ${(props) => props.theme.fontMono};
  font-size: 11px;
  font-weight: 500;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  color: ${(props) => props.theme.mutedForeground};
`;

export const GameLogOpponent = styled.span`
  font-size: 12px;
  font-weight: 500;
  line-height: 1.25;
  color: ${(props) => props.theme.mutedForeground};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const GameLogValue = styled.span`
  font-family: ${(props) => props.theme.fontMono};
  font-size: 12px;
  font-weight: 700;
  line-height: 1.25;
  text-align: right;
  font-variant-numeric: tabular-nums;
  color: ${(props) => props.theme.foreground};
`;

interface GameLogHitMarkerProps {
  $isHit: boolean;
}

export const GameLogHitMarker = styled.span<GameLogHitMarkerProps>`
  width: 10px;
  height: 10px;
  border-radius: 2px;
  background: ${(props) =>
    props.$isHit ? props.theme.success : props.theme.destructive};
`;

export const GameLogEmpty = styled.p`
  margin: 0;
  padding: 4px 0;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.35;
  color: ${(props) => props.theme.mutedForeground};
`;

export const GameLogSkeletonRow = styled.div`
  display: grid;
  grid-template-columns: 44px 1fr auto 10px;
  gap: ${(props) => props.theme.spacingSm};
  padding: 8px 0;
  border-bottom: 1px dashed ${(props) => props.theme.gameLogRowDivider};

  &:last-child {
    border-bottom: none;
  }
`;

const lastUpdatedFooterTypography = css`
  font-family: ${(props) => props.theme.fontMono};
  font-size: ${designTokens.typography.lastUpdatedFooter.size};
  font-weight: ${designTokens.typography.lastUpdatedFooter.weight};
  line-height: 1.25;
  font-variant-numeric: tabular-nums;
`;

export const LastUpdatedFooter = styled.div`
  ${lastUpdatedFooterTypography}
  margin-top: ${(props) => props.theme.spacingXs};
  color: ${(props) => props.theme.graphite};
`;

export const LastUpdatedStalePill = styled.div`
  ${lastUpdatedFooterTypography}
  align-self: flex-start;
  margin-top: ${(props) => props.theme.spacingXs};
  padding: 4px 8px;
  border-radius: ${(props) => props.theme.radiusPill};
  border: 1px solid ${(props) => props.theme.staleWarningBorder};
  background: ${(props) => props.theme.staleWarningFill};
  color: ${(props) => props.theme.foreground};
`;