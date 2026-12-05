import styled from "styled-components";

import type { HitRateThresholdFill } from "psp_course_work/shared/design/resolveHitRateThresholdFill";
import {
  HIT_STRIP_CELL_HIT,
  type HitStripCellState,
} from "psp_course_work/shared/hitRate/hitStripCell";

export const ComparePageFrame = styled.main`
  max-width: 960px;
  margin: 0 auto;
  padding: 32px 20px 48px;
  font-family: ${(props) => props.theme.fontSans};
  color: ${(props) => props.theme.foreground};
`;

export const CompareTitle = styled.h1`
  margin: 0 0 8px;
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.2;
`;

export const CompareSubtitle = styled.p`
  margin: 0 0 24px;
  font-size: 0.9375rem;
  line-height: 1.5;
  color: ${(props) => props.theme.mutedForeground};
`;

export const FilterForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
`;

export const PlayerRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px;
`;

export const FieldBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1 1 200px;
  min-width: 160px;
`;

export const FieldLabel = styled.label`
  font-size: 0.8rem;
  font-weight: 600;
  color: ${(props) => props.theme.mutedForeground};
`;

export const SelectInput = styled.select`
  font: inherit;
  padding: 10px 12px;
  border-radius: ${(props) => props.theme.radius};
  border: 1px solid ${(props) => props.theme.border};
  background: ${(props) => props.theme.paper};
  color: ${(props) => props.theme.foreground};

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.primary};
    outline-offset: 2px;
  }
`;

export const TextInput = styled.input`
  font: inherit;
  padding: 10px 12px;
  border-radius: ${(props) => props.theme.radius};
  border: 1px solid ${(props) => props.theme.border};
  background: ${(props) => props.theme.paper};
  color: ${(props) => props.theme.foreground};
  font-variant-numeric: tabular-nums;

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.primary};
    outline-offset: 2px;
  }
`;

export const VsLabel = styled.span`
  padding-bottom: 12px;
  font-size: 0.875rem;
  font-weight: 700;
  color: ${(props) => props.theme.mutedForeground};
`;

export const ControlsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 16px;
`;

export const ToggleRow = styled.div`
  display: inline-flex;
  gap: 3px;
  padding: 3px;
  border-radius: ${(props) => props.theme.radiusPill};
  background: ${(props) => props.theme.muted};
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
  padding: 6px 12px;
  border-radius: ${(props) => props.theme.radiusPill};
  font: inherit;
  font-size: 12px;
  font-weight: 550;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.primary};
    outline-offset: 2px;
  }
`;

export const ApplyButton = styled.button`
  border: none;
  border-radius: ${(props) => props.theme.radius};
  padding: 10px 16px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  background: ${(props) => props.theme.primary};
  color: ${(props) => props.theme.paper};

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.primary};
    outline-offset: 2px;
  }
`;

export const InlineError = styled.p`
  margin: 0 0 16px;
  font-size: 0.85rem;
  color: ${(props) => props.theme.destructive};
`;

export const LoadingText = styled.p`
  margin: 0;
  font-size: 0.9rem;
  color: ${(props) => props.theme.mutedForeground};
`;

export const CardsRow = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
`;

export const PlayerCard = styled.article`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: ${(props) => props.theme.spacingLg};
  border: 1px solid ${(props) => props.theme.border};
  border-radius: ${(props) => props.theme.radius};
  box-shadow: ${(props) => props.theme.shadowCard};
  background: ${(props) => props.theme.background};
`;

export const PlayerName = styled.h2`
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
`;

export const PropMeta = styled.p`
  margin: 0;
  font-family: ${(props) => props.theme.fontMono};
  font-size: 12.5px;
  font-weight: 500;
  color: ${(props) => props.theme.mutedForeground};
  font-variant-numeric: tabular-nums;
`;

export const HeroRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${(props) => props.theme.spacingMd};
`;

interface HitRateBadgeProps {
  $fill: HitRateThresholdFill;
}

const badgeBackground = (
  props: HitRateBadgeProps & {
    theme: { success: string; destructive: string; muted: string };
  },
): string => {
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
  min-width: 72px;
  height: 64px;
  padding: 4px 10px;
  border-radius: ${(props) => props.theme.radius};
  background: ${badgeBackground};
  font-family: ${(props) => props.theme.fontMono};
  font-size: 40px;
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
`;

export const HitsFraction = styled.p`
  margin: 0;
  font-family: ${(props) => props.theme.fontMono};
  font-size: 14px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
`;

export const WindowLabel = styled.p`
  margin: 0;
  font-size: 12px;
  font-weight: 500;
  color: ${(props) => props.theme.mutedForeground};
`;

export const HitStripRow = styled.div`
  display: flex;
  flex-wrap: nowrap;
  gap: 4px;
`;

interface HitStripCellProps {
  $state: HitStripCellState;
}

export const HitStripCell = styled.span<HitStripCellProps>`
  flex: 1 1 0;
  min-width: 0;
  height: 10px;
  border-radius: 2px;
  background: ${(props) =>
    props.$state === HIT_STRIP_CELL_HIT
      ? props.theme.success
      : props.theme.muted};
  border: 1px solid
    ${(props) =>
      props.$state === HIT_STRIP_CELL_HIT
        ? props.theme.success
        : props.theme.border};
`;