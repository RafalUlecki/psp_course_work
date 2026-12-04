"use client";

import { resolveHitRateThresholdFill } from "psp_course_work/shared/design/resolveHitRateThresholdFill";
import type { ReactElement } from "react";

import type { ComparePlayerSide } from "@/src/lib/compare/types/api";
import { buildHitStripCells } from "@/src/lib/compareWeb/buildHitStripCells";
import { formatCompareStatLabel } from "@/src/lib/compareWeb/formatCompareStatLabel";
import type { StatKey } from "@/src/lib/hitRate/types/computeHitRate";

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
  dataProphoverCard: string;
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
  const { playerName, side, stat, line, lastN, dataProphoverCard } = props;

  const hitRatePercent = resolveHitRatePercent(side.hitRate);
  const thresholdFill = resolveHitRateThresholdFill(hitRatePercent);
  const percentLabel = hitRatePercent === null ? "—" : `${hitRatePercent}%`;
  const stripCells = buildHitStripCells({ games: side.games, line });

  return (
    <PlayerCard data-prophover-compare-card="" data-prophover-slot={dataProphoverCard}>
      <PlayerName data-prophover-compare-player-name="">{playerName}</PlayerName>
      <PropMeta data-prophover-compare-prop-meta="">
        {formatCompareStatLabel(stat)} · over {formatLineValue(line)}
      </PropMeta>
      <HeroRow data-prophover-compare-hero="">
        <HitRateBadge $fill={thresholdFill} aria-hidden="true">
          {percentLabel}
        </HitRateBadge>
        <div>
          <HitsFraction data-prophover-compare-hits="">
            {side.hits}/{side.n}
          </HitsFraction>
          <WindowLabel>Last {lastN} games</WindowLabel>
        </div>
      </HeroRow>
      <HitStripRow data-prophover-compare-hit-strip="" aria-hidden="true">
        {stripCells.map((cellState, index) => (
          <HitStripCell key={`${side.playerId}-${index}`} $state={cellState} />
        ))}
      </HitStripRow>
    </PlayerCard>
  );
};