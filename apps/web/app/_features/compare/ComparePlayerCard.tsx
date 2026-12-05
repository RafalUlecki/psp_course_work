"use client";

import { resolveHitRateThresholdFill } from "hoverate/shared/design/resolveHitRateThresholdFill";
import type { ReactElement } from "react";

import type { ComparePlayerSide } from "@/src/lib/domains/compare/types/api";
import { buildHitStripCells } from "@/src/lib/web/compare/buildHitStripCells";
import { formatCompareStatLabel } from "@/src/lib/web/compare/formatCompareStatLabel";
import type { StatKey } from "hoverate/shared/hitRate/statKey";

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
} from "./styles/comparePageStyles";

interface ComparePlayerCardProps {
  playerName: string;
  side: ComparePlayerSide;
  stat: StatKey;
  line: number;
  lastN: number;
  dataHoverateCard: string;
}

const formatLineValue = (line: number): string =>
  Number.isInteger(line) ? String(line) : line.toFixed(1);

const resolveHitRatePercent = (
  hitRate: number | null,
): number | null => {
  if (hitRate === null) {
    return null;
  }

  return Math.round(hitRate * 100);
};

export const ComparePlayerCard = (props: ComparePlayerCardProps): ReactElement => {
  const { playerName, side, stat, line, lastN, dataHoverateCard } = props;

  const hitRatePercent = resolveHitRatePercent(side.hitRate);
  const thresholdFill = resolveHitRateThresholdFill(hitRatePercent);
  const percentLabel = hitRatePercent === null ? "—" : `${hitRatePercent}%`;
  const stripCells = buildHitStripCells({ games: side.games, line });

  return (
    <PlayerCard data-hoverate-compare-card="" data-hoverate-slot={dataHoverateCard}>
      <PlayerName data-hoverate-compare-player-name="">{playerName}</PlayerName>
      <PropMeta data-hoverate-compare-prop-meta="">
        {formatCompareStatLabel(stat)} · over {formatLineValue(line)}
      </PropMeta>
      <HeroRow data-hoverate-compare-hero="">
        <HitRateBadge $fill={thresholdFill} aria-hidden="true">
          {percentLabel}
        </HitRateBadge>
        <div>
          <HitsFraction data-hoverate-compare-hits="">
            {side.hits}/{side.n}
          </HitsFraction>
          <WindowLabel>Last {lastN} games</WindowLabel>
        </div>
      </HeroRow>
      <HitStripRow data-hoverate-compare-hit-strip="" aria-hidden="true">
        {stripCells.map((cellState, index) => (
          <HitStripCell key={`${side.playerId}-${index}`} $state={cellState} />
        ))}
      </HitStripRow>
    </PlayerCard>
  );
};