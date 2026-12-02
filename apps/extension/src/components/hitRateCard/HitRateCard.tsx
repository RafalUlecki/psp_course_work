import { useForm, useStore } from "@tanstack/react-form";
import {
  useState,
  type PointerEvent,
  type ReactElement,
  type SyntheticEvent,
} from "react";

import {
  HIT_RATE_CARD_ERROR_TEXT,
  HIT_RATE_CARD_LOADING_TEXT,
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
  FilterLabel,
  FiltersRow,
  HelperText,
  HitRateCardGlobalStyle,
  LineControl,
  LineSlider,
  LineValue,
  Panel,
  PlayerContext,
  SignInButton,
  SignInPanel,
  Summary,
  SummaryRow,
  ToggleButton,
  ToggleRow,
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

export const HitRateCard = (props: HitRateCardProps): ReactElement => {
  const {
    prop,
    anchorTop,
    anchorLeft,
    onLineSliderActiveChange,
    onRequestHide,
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
  let summaryText = HIT_RATE_CARD_LOADING_TEXT;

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

  const playerContext = `${player} · ${stat} over ${formatLineValue(propLine)}`;

  return (
    <CardAnchor style={{ top: anchorTop, left: anchorLeft }}>
      <HitRateCardGlobalStyle />
      <Panel
        data-prophover-card=""
        data-prophover-client-id={clientIdForData}
        onClick={stop}
        onMouseDown={stop}
        onMouseUp={stop}
        onPointerDown={stop}
        onPointerUp={stop}
      >
        {!auth.signedIn ? (
          <SignInPanel data-prophover-sign-in-panel="">
            <PlayerContext data-prophover-player-context="">
              {playerContext}
            </PlayerContext>
            <Summary
              data-prophover-summary=""
              data-prophover-state={viewStatus}
              $viewStatus={viewStatus}
            >
              {summaryText}
            </Summary>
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
            <SummaryRow>
              <Summary
                data-prophover-summary=""
                data-prophover-state={viewStatus}
                $viewStatus={viewStatus}
              >
                {summaryText}
              </Summary>
              <WatchlistStar
                playerId={playerId}
                watchlistEnabled={auth.signedIn}
              />
            </SummaryRow>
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
            <FiltersRow data-prophover-filters="">
              <form.Field name="opponent">
                {(field) => (
                  <FilterLabel>
                    Opponent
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
                  </FilterLabel>
                )}
              </form.Field>
              <form.Field name="venue">
                {(field) => (
                  <FilterLabel>
                    Venue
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
                  </FilterLabel>
                )}
              </form.Field>
            </FiltersRow>
          </>
        )}
      </Panel>
    </CardAnchor>
  );
};