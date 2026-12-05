import styled from "styled-components";

import { PROPHOVER_DISPLAY_NAME } from "psp_course_work/shared/brand/displayName";

import {
  SHARE_BADGE_SIZE_PX,
  SHARE_CARD_RADIUS_PX,
  SHARE_CARD_WIDTH_PX,
  SHARE_DISCLAIMER,
} from "@/src/lib/share/constants/shareBrand";
import { designTokens } from "psp_course_work/shared/design/tokens";

const ink = designTokens.colors.foreground;
const paper = designTokens.colors.paper;
const lime = designTokens.colors.success;
const mutedInk = "rgba(255, 255, 255, 0.35)";

export const ShareCardRoot = styled.article`
  width: ${SHARE_CARD_WIDTH_PX}px;
  max-width: 100%;
  border-radius: ${SHARE_CARD_RADIUS_PX}px;
  background: ${ink};
  color: ${paper};
  padding: ${designTokens.spacing.lg};
  display: flex;
  flex-direction: column;
  gap: ${designTokens.spacing.md};
  box-shadow: ${designTokens.shadow.card};
  font-family: ${designTokens.typography.fontSans};
`;

export const ShareCardHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${designTokens.spacing.sm};
`;

export const BrandLockup = styled.div`
  display: flex;
  align-items: center;
  gap: ${designTokens.spacing.sm};
  min-width: 0;
`;

export const Wordmark = styled.span`
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.2;
  color: ${paper};
`;

export const LeagueWindowLabel = styled.span`
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.72);
`;

export const PlayerName = styled.h2`
  margin: 0;
  font-size: ${designTokens.typography.playerName.size};
  font-weight: ${designTokens.typography.playerName.weight};
  line-height: 1.25;
  color: ${paper};
`;

export const PropLine = styled.p`
  margin: 0;
  font-size: ${designTokens.typography.propMeta.size};
  font-weight: ${designTokens.typography.propMeta.weight};
  line-height: 1.3;
  color: rgba(255, 255, 255, 0.82);
`;

export const HeroRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${designTokens.spacing.md};
`;

export const PercentBadge = styled.div`
  width: ${SHARE_BADGE_SIZE_PX}px;
  height: ${SHARE_BADGE_SIZE_PX}px;
  border-radius: ${designTokens.radius.card};
  background: ${lime};
  color: ${ink};
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${designTokens.typography.fontMono};
  font-size: 28px;
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
`;

export const HitsLabel = styled.p`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  color: ${paper};
`;

export const HitStripRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
`;

interface HitStripCellProps {
  $hit: boolean;
}

export const HitStripCell = styled.span<HitStripCellProps>`
  width: 14px;
  height: 14px;
  border-radius: 4px;
  background: ${(props) => (props.$hit ? lime : mutedInk)};
`;

export const Disclaimer = styled.footer`
  margin: 0;
  padding-top: ${designTokens.spacing.xs};
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  font-size: ${designTokens.typography.bodySm.size};
  font-weight: ${designTokens.typography.bodySm.weight};
  line-height: 1.35;
  color: rgba(255, 255, 255, 0.65);
`;

export const shareDisclaimerText = SHARE_DISCLAIMER;
export const shareWordmarkText = PROPHOVER_DISPLAY_NAME;