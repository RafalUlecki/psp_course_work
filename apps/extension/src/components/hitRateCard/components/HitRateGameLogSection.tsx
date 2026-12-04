import type { ReactElement } from "react";

import { HIT_RATE_GAME_LOG_EMPTY_TEXT } from "../constants/hitRateCardConstants";
import type { HitRateGame } from "../types/hitRateApi";
import { formatLineValue } from "../utils/resolveLineSliderBounds";
import { mapHitRateGameLogRows } from "../utils/mapHitRateGameLogRow";
import {
  GameLogDate,
  GameLogEmpty,
  GameLogHeader,
  GameLogHitMarker,
  GameLogList,
  GameLogOpponent,
  GameLogRow,
  GameLogSection,
  GameLogSkeletonRow,
  GameLogValue,
  SkeletonBlock,
} from "../hitRateCardStyles";

export type HitRateGameLogViewStatus = "loading" | "empty" | "data" | "hidden";

interface HitRateGameLogSectionProps {
  stat: string;
  line: number;
  games: HitRateGame[] | undefined;
  viewStatus: HitRateGameLogViewStatus;
}

const statHeaderLabel = (stat: string, line: number): string => {
  const normalizedStat = stat.trim().toUpperCase();

  return `${normalizedStat} vs ${formatLineValue(line)}`;
};

export const HitRateGameLogSection = (
  props: HitRateGameLogSectionProps,
): ReactElement | null => {
  const { stat, line, games, viewStatus } = props;

  if (viewStatus === "hidden") {
    return null;
  }

  if (viewStatus === "loading") {
    return (
      <GameLogSection data-prophover-game-log="" aria-busy="true">
        <GameLogHeader>
          <span>Game log</span>
          <span>{statHeaderLabel(stat, line)}</span>
        </GameLogHeader>
        <GameLogList>
          {[0, 1, 2].map((index) => (
            <GameLogSkeletonRow key={index}>
              <SkeletonBlock $height="12px" $width="36px" />
              <SkeletonBlock $height="12px" $width="72px" />
              <SkeletonBlock $height="12px" $width="24px" />
              <SkeletonBlock $height="10px" $width="10px" />
            </GameLogSkeletonRow>
          ))}
        </GameLogList>
      </GameLogSection>
    );
  }

  const rows =
    games === undefined ? [] : mapHitRateGameLogRows({ games, line });

  return (
    <GameLogSection data-prophover-game-log="">
      <GameLogHeader>
        <span>Game log</span>
        <span>{statHeaderLabel(stat, line)}</span>
      </GameLogHeader>
      {viewStatus === "empty" ? (
        <GameLogEmpty data-prophover-game-log-empty="">
          {HIT_RATE_GAME_LOG_EMPTY_TEXT}
        </GameLogEmpty>
      ) : (
        <GameLogList>
          {rows.map((row) => (
            <GameLogRow
              key={row.key}
              data-prophover-game-log-row=""
              data-prophover-game-log-hit={row.isHit ? "true" : "false"}
            >
              <GameLogDate>{row.dateLabel}</GameLogDate>
              <GameLogOpponent>{row.opponentLabel}</GameLogOpponent>
              <GameLogValue>{row.valueLabel}</GameLogValue>
              <GameLogHitMarker
                $isHit={row.isHit}
                aria-hidden="true"
                title={row.isHit ? "Hit" : "Miss"}
              />
            </GameLogRow>
          ))}
        </GameLogList>
      )}
    </GameLogSection>
  );
};