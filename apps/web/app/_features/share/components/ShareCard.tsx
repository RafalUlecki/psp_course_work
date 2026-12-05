import type { ReactElement } from "react";

import { formatShareLine } from "@/src/lib/domains/share/formatShareLine";
import { resolveShareHitRatePercent } from "@/src/lib/domains/share/formatShareSummaryText";
import type { ShareCardModel } from "@/src/lib/domains/share/types/shareCardModel";

import { ShareHitStrip } from "./ShareHitStrip";
import { HoverateMascot3d } from "../../../_app/components/HoverateMascot3d";
import {
  BrandLockup,
  Disclaimer,
  HeroRow,
  HitsLabel,
  LeagueWindowLabel,
  PercentBadge,
  PlayerName,
  PropLine,
  ShareCardHeader,
  ShareCardRoot,
  Wordmark,
  shareDisclaimerText,
  shareWordmarkText,
} from "../styles/shareCardStyles";

interface ShareCardProps {
  model: ShareCardModel;
}

export const ShareCard = (props: ShareCardProps): ReactElement => {
  const { model } = props;
  const percent = resolveShareHitRatePercent(model.hitRate);
  const percentLabel = percent === null ? "—" : `${percent}%`;
  const lineText = formatShareLine(model.line);

  return (
    <ShareCardRoot data-hoverate-share-card="">
      <ShareCardHeader>
        <BrandLockup>
          <HoverateMascot3d sizePx={32} />
          <Wordmark data-hoverate-share-wordmark="">{shareWordmarkText}</Wordmark>
        </BrandLockup>
        <LeagueWindowLabel data-hoverate-share-window="">
          NBA · LAST {model.n}
        </LeagueWindowLabel>
      </ShareCardHeader>
      <div>
        <PlayerName data-hoverate-share-player="">{model.playerName}</PlayerName>
        <PropLine data-hoverate-share-prop="">
          {model.stat} · over {lineText}
        </PropLine>
      </div>
      <HeroRow>
        <PercentBadge data-hoverate-share-percent="" aria-hidden="true">
          {percentLabel}
        </PercentBadge>
        <HitsLabel data-hoverate-share-hits="">
          {model.hits}/{model.n} hits
        </HitsLabel>
      </HeroRow>
      <ShareHitStrip gameHits={model.gameHits} />
      <Disclaimer data-hoverate-share-disclaimer="">
        {shareDisclaimerText}
      </Disclaimer>
    </ShareCardRoot>
  );
};