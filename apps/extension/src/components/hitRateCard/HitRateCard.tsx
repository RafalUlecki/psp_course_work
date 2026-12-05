import { useForm, useStore } from "@tanstack/react-form";
import { resolveHitRateThresholdFill } from "psp_course_work/shared/design/resolveHitRateThresholdFill";
import { designTokens } from "psp_course_work/shared/design/tokens";
import {
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactElement,
  type SyntheticEvent,
} from "react";

import {
  HIT_RATE_CARD_ERROR_TEXT,
  HIT_RATE_LAST_N_OPTIONS,
  HIT_RATE_LINE_DEBOUNCE_MS,
  HIT_RATE_VENUE_FILTER_OPTIONS,
  HitRateLastN,
  HitRateVenueFilter,
} from "./constants/hitRateCardConstants";
import {
  HIT_RATE_CARD_SESSION_EXPIRED_TITLE,
  HIT_RATE_CARD_SIGN_IN_PROMPT,
  HIT_RATE_CARD_TOKEN_TTL_HINT,
  SIGN_IN_LAUNCH_FAILED_HINT,
} from "../../auth/constants";
import { requestStartSignIn } from "../../auth/requestAuthRuntime";
import { useAuthSession } from "../../settings/useAuthSession";
import { WatchlistStar } from "../watchlist/WatchlistStar";
import {
  HitRateGameLogSection,
  type HitRateGameLogViewStatus,
} from "./components/HitRateGameLogSection";
import { HitRateLastUpdatedFooter } from "./components/HitRateLastUpdatedFooter";
import { HoverateMascot3d } from "../HoverateMascot3d";
import { useHitRateQuery } from "./requests/useHitRateQuery";
import type { HitRateCardProps } from "./types/hitRateCard";
import {
  alignLineToStep,
  formatLineValue,
  resolveLineSliderBounds,
} from "./utils/resolveLineSliderBounds";
import { resolveHitRateCardSummary } from "./utils/resolveHitRateCardSummary";
import { useDebouncedValue } from "./utils/useDebouncedValue";
import {
  CardAnchor,
  ErrorIcon,
  ErrorRow,
  FilterHeading,
  FilterSection,
  HeaderStack,
  HitRateBadge,
  HitRateCardGlobalStyle,
  HitRateHeroRow,
  HitRateMeta,
  HitsFraction,
  HelperText,
  LineControl,
  LineSlider,
  LineValue,
  Panel,
  PlayerName,
  PropMeta,
  SignInButton,
  SignInPanel,
  SignInPlayerMeta,
  SignInTitle,
  SkeletonBlock,
  SkeletonHero,
  SkeletonMetaColumn,
  StateMessage,
  ToggleButton,
  ToggleRow,
  TopRow,
  VisuallyHidden,
  WindowLabel,
} from "./hitRateCardStyles";

type HitRateCardViewStatus =
  | "loading"
  | "data"
  | "empty"
  | "error"
  | "signed-out"
  | "session-expired";

const stop = (event: SyntheticEvent): void => {
  event.stopPropagation();
};

const resolveHitRatePercent = (
  hitRate: number | null | undefined,
): number | null => {
  if (hitRate === null || hitRate === undefined) {
    return null;
  }
  return Math.round(hitRate * 100);
};

export const HitRateCard = (props: HitRateCardProps): ReactElement => {
  const {
    prop,
    anchorTop,
    anchorLeft,
    onLineSliderActiveChange,
    onRequestHide,
    onCardInteraction,
    rowElement,
  } = props;

  const { player, playerId, stat, line: propLine, opponentCodes } = prop;
  const auth = useAuthSession();
  const [signInLaunchFailed, setSignInLaunchFailed] = useState(false);
  const lineSlider = resolveLineSliderBounds({ fixtureLine: propLine });
  const { min: lineMin, max: lineMax, step: lineStep } = lineSlider;

  const form = useForm({
    defaultValues: {
      lastN: HitRateLastN.Ten,
      opponent: HitRateVenueFilter.All as string,
      venue: HitRateVenueFilter.All as string,
      line: propLine,
    },
  });

  const { lastN, opponent, venue, line } = useStore(form.store, (state) => ({
    lastN: state.values.lastN,
    opponent: state.values.opponent,
    venue: state.values.venue,
    line: state.values.line,
  }));

  const debouncedLine = useDebouncedValue(line, HIT_RATE_LINE_DEBOUNCE_MS);

  const query = useHitRateQuery({
    playerId,
    stat,
    line: debouncedLine,
    lastN,
    opponent,
    venue,
    enabled: auth.signedIn,
  });

  const summaryIsCurrent =
    auth.signedIn &&
    line === debouncedLine &&
    !query.isPending &&
    !query.isFetching;

  let viewStatus: HitRateCardViewStatus = "loading";
  let summaryText = "Loading";

  if (!auth.signedIn) {
    viewStatus = auth.sessionExpired ? "session-expired" : "signed-out";
    summaryText = auth.sessionExpired
      ? HIT_RATE_CARD_SESSION_EXPIRED_TITLE
      : HIT_RATE_CARD_SIGN_IN_PROMPT;
  } else if (summaryIsCurrent && query.isError) {
    viewStatus = "error";
    summaryText = HIT_RATE_CARD_ERROR_TEXT;
  } else if (summaryIsCurrent && query.data) {
    summaryText = resolveHitRateCardSummary({
      stat,
      line: debouncedLine,
      hitRate: query.data.hitRate,
      hits: query.data.hits,
      n: query.data.n,
    });
    viewStatus = query.data.n === 0 ? "empty" : "data";
  }

  const clientIdForData =
    auth.profile?.clientId ?? auth.clientId;

  const opponentOptions = [
    { value: HitRateVenueFilter.All, label: "All" },
    ...opponentCodes.map((code) => ({ value: code, label: code })),
  ];

  const endSliderDrag = (event: PointerEvent<HTMLInputElement>): void => {
    onLineSliderActiveChange(false);
    const underPointer = document.elementFromPoint(
      event.clientX,
      event.clientY,
    );
    if (!underPointer || !rowElement.contains(underPointer)) {
      onRequestHide();
    }
  };

  const hitRatePercent = resolveHitRatePercent(query.data?.hitRate);
  const thresholdFill = resolveHitRateThresholdFill(hitRatePercent);

  let gameLogViewStatus: HitRateGameLogViewStatus = "loading";

  if (!auth.signedIn || viewStatus === "error") {
    gameLogViewStatus = "hidden";
  } else if (viewStatus === "loading") {
    gameLogViewStatus = "loading";
  } else if (viewStatus === "empty") {
    gameLogViewStatus = "empty";
  } else if (viewStatus === "data") {
    gameLogViewStatus = "data";
  }

  const sliderFillPercent =
    lineMax > lineMin
      ? ((line - lineMin) / (lineMax - lineMin)) * 100
      : 0;

  const sliderStyle = {
    "--ph-slider-fill": `${sliderFillPercent}%`,
  } as CSSProperties;

  const renderHero = (): ReactElement => {
    if (viewStatus === "loading") {
      return (
        <SkeletonHero data-prophover-summary="" data-prophover-state={viewStatus}>
          <VisuallyHidden>{summaryText}</VisuallyHidden>
          <SkeletonBlock $height="56px" $width="88px" />
          <SkeletonMetaColumn>
            <SkeletonBlock $height="14px" $width="64px" />
            <SkeletonBlock $height="12px" $width="96px" />
          </SkeletonMetaColumn>
        </SkeletonHero>
      );
    }

    if (viewStatus === "error") {
      return (
        <ErrorRow data-prophover-summary="" data-prophover-state={viewStatus}>
          <ErrorIcon aria-hidden="true">!</ErrorIcon>
          <StateMessage>{HIT_RATE_CARD_ERROR_TEXT}</StateMessage>
        </ErrorRow>
      );
    }

    if (viewStatus === "empty") {
      return (
        <HitRateHeroRow data-prophover-summary="" data-prophover-state={viewStatus}>
          <VisuallyHidden>{summaryText}</VisuallyHidden>
          <HitRateBadge $fill="muted" aria-hidden="true">
            —
          </HitRateBadge>
          <HitRateMeta>
            <StateMessage>Not enough data</StateMessage>
            <WindowLabel>Last {lastN} games</WindowLabel>
          </HitRateMeta>
        </HitRateHeroRow>
      );
    }

    if (viewStatus === "data" && query.data) {
      const percentLabel =
        hitRatePercent === null ? "—" : `${hitRatePercent}%`;

      return (
        <HitRateHeroRow data-prophover-summary="" data-prophover-state={viewStatus}>
          <VisuallyHidden>{summaryText}</VisuallyHidden>
          <HitRateBadge $fill={thresholdFill} aria-hidden="true">
            {percentLabel}
          </HitRateBadge>
          <HitRateMeta>
            <HitsFraction>
              {query.data.hits}/{query.data.n}
            </HitsFraction>
            <WindowLabel>Last {lastN} games</WindowLabel>
          </HitRateMeta>
        </HitRateHeroRow>
      );
    }

    return (
      <SkeletonHero data-prophover-summary="" data-prophover-state="loading">
        <VisuallyHidden>{summaryText}</VisuallyHidden>
        <SkeletonBlock $height="56px" $width="88px" />
      </SkeletonHero>
    );
  };

  return (
    <CardAnchor style={{ top: anchorTop, left: anchorLeft }}>
      <HitRateCardGlobalStyle />
      <Panel
        data-prophover-card=""
        data-prophover-client-id={clientIdForData}
        $isError={viewStatus === "error"}
        onClick={stop}
        onMouseDown={stop}
        onMouseUp={stop}
        onPointerDown={(event) => {
          stop(event);
          onCardInteraction();
        }}
        onPointerUp={stop}
      >
        {!auth.signedIn ? (
          <SignInPanel data-prophover-sign-in-panel="">
            <HoverateMascot3d sizePx={designTokens.mascotSignInPx} />
            <SignInTitle
              data-prophover-summary=""
              data-prophover-state={viewStatus}
            >
              {summaryText}
            </SignInTitle>
            <SignInPlayerMeta data-prophover-player-context="">
              {player} · {stat} over {formatLineValue(propLine)}
            </SignInPlayerMeta>
            {auth.sessionExpired ? (
              <HelperText data-prophover-token-ttl-hint="">
                {HIT_RATE_CARD_TOKEN_TTL_HINT}
              </HelperText>
            ) : null}
            {signInLaunchFailed ? (
              <HelperText data-prophover-sign-in-error="">
                {SIGN_IN_LAUNCH_FAILED_HINT}
              </HelperText>
            ) : null}
            <SignInButton
              type="button"
              data-prophover-sign-in=""
              onClick={(event) => {
                event.preventDefault();
                stop(event);
                setSignInLaunchFailed(false);
                void requestStartSignIn().then((ok) => {
                  if (!ok) {
                    setSignInLaunchFailed(true);
                  }
                });
              }}
            >
              Sign in
            </SignInButton>
          </SignInPanel>
        ) : (
          <>
            <TopRow>
              <HeaderStack>
                <PlayerName data-prophover-player-context="">{player}</PlayerName>
                <PropMeta>
                  {stat} · over {formatLineValue(propLine)}
                </PropMeta>
              </HeaderStack>
              <WatchlistStar
                playerId={playerId}
                watchlistEnabled={auth.signedIn}
              />
            </TopRow>
            {renderHero()}
            <HitRateGameLogSection
              stat={stat}
              line={line}
              games={query.data?.games}
              viewStatus={gameLogViewStatus}
            />
            <FilterSection>
              <FilterHeading>Window</FilterHeading>
              <ToggleRow data-prophover-last-n-toggle="">
                {HIT_RATE_LAST_N_OPTIONS.map((value) => (
                  <ToggleButton
                    key={value}
                    type="button"
                    data-prophover-last-n={value}
                    $selected={lastN === value}
                    aria-pressed={lastN === value}
                    onClick={(event) => {
                      event.preventDefault();
                      stop(event);
                      form.setFieldValue("lastN", value);
                    }}
                  >
                    Last {value}
                  </ToggleButton>
                ))}
              </ToggleRow>
            </FilterSection>
            <form.Field name="line">
              {(field) => (
                <LineControl data-prophover-line-control="">
                  Line
                  <LineSlider
                    type="range"
                    data-prophover-line-slider=""
                    min={lineMin}
                    max={lineMax}
                    step={lineStep}
                    value={field.state.value}
                    style={sliderStyle}
                    onPointerDown={(event) => {
                      stop(event);
                      onLineSliderActiveChange(true);
                      event.currentTarget.setPointerCapture(event.pointerId);
                    }}
                    onPointerUp={(event) => {
                      stop(event);
                      endSliderDrag(event);
                    }}
                    onPointerCancel={(event) => {
                      stop(event);
                      endSliderDrag(event);
                    }}
                    onInput={(event) => {
                      stop(event);
                      field.handleChange(
                        alignLineToStep(
                          Number(event.currentTarget.value),
                          lineStep,
                        ),
                      );
                    }}
                    onClick={stop}
                    onMouseDown={stop}
                    onMouseUp={stop}
                    onMouseMove={stop}
                    onTouchStart={stop}
                    onTouchEnd={stop}
                    onTouchMove={stop}
                  />
                  <LineValue data-prophover-line-value="">
                    {formatLineValue(field.state.value)}
                  </LineValue>
                </LineControl>
              )}
            </form.Field>
            <div data-prophover-filters="">
              <FilterSection>
                <FilterHeading>Opponent</FilterHeading>
                <form.Field name="opponent">
                  {(field) => (
                    <ToggleRow data-prophover-opponent-toggle="">
                      {opponentOptions.map((option) => (
                        <ToggleButton
                          key={option.value || "all"}
                          type="button"
                          data-prophover-opponent={option.value || "all"}
                          $selected={field.state.value === option.value}
                          aria-pressed={field.state.value === option.value}
                          onClick={(event) => {
                            event.preventDefault();
                            stop(event);
                            field.handleChange(option.value);
                          }}
                        >
                          {option.label}
                        </ToggleButton>
                      ))}
                    </ToggleRow>
                  )}
                </form.Field>
              </FilterSection>
              <FilterSection>
                <FilterHeading>Venue</FilterHeading>
                <form.Field name="venue">
                  {(field) => (
                    <ToggleRow data-prophover-venue-toggle="">
                      {HIT_RATE_VENUE_FILTER_OPTIONS.map((option) => (
                        <ToggleButton
                          key={option.value || "all"}
                          type="button"
                          data-prophover-venue={option.value || "all"}
                          $selected={field.state.value === option.value}
                          aria-pressed={field.state.value === option.value}
                          onClick={(event) => {
                            event.preventDefault();
                            stop(event);
                            field.handleChange(option.value);
                          }}
                        >
                          {option.label}
                        </ToggleButton>
                      ))}
                    </ToggleRow>
                  )}
                </form.Field>
              </FilterSection>
            </div>
            {query.data?.lastUpdatedAt ? (
              <HitRateLastUpdatedFooter
                lastUpdatedAt={query.data.lastUpdatedAt}
              />
            ) : null}
          </>
        )}
      </Panel>
    </CardAnchor>
  );
};