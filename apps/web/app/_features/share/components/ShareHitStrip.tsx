import type { ReactElement } from "react";

import {
  HitStripCell,
  HitStripRow,
} from "../styles/shareCardStyles";

interface ShareHitStripProps {
  gameHits: boolean[];
}

export const ShareHitStrip = (props: ShareHitStripProps): ReactElement => {
  const { gameHits } = props;

  return (
    <HitStripRow data-prophover-share-hit-strip="">
      {gameHits.map((hit, index) => (
        <HitStripCell
          key={`${index}-${hit ? "1" : "0"}`}
          $hit={hit}
          title={hit ? "Hit" : "Miss"}
        />
      ))}
    </HitStripRow>
  );
};