"use client";

import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactElement } from "react";
import type { ZodError } from "zod";

import {
  STAT_KEYS,
  isStatKey,
} from "psp_course_work/shared/hitRate/statKey";

import {
  compareFormSchema,
  type CompareFormValues,
} from "@/src/lib/compareWeb/compareFormSchema";
import { fetchCompare } from "@/src/lib/compareWeb/fetchCompare";
import { mergeCompareFormFromSearchParams } from "@/src/lib/compareWeb/mergeCompareFormFromSearchParams";
import { loadComparePlayerOptions } from "@/src/lib/compareWeb/loadComparePlayerOptions";
import { resolveComparePlayerLabel } from "@/src/lib/compareWeb/resolveComparePlayerLabel";
import { formFieldErrorMessage } from "@/src/lib/zod/firstZodIssueMessage";

import { MarketingNav } from "../marketing/MarketingNav";
import { ComparePlayerCard } from "./ComparePlayerCard";
import {
  ApplyButton,
  CardsRow,
  ComparePageFrame,
  CompareSubtitle,
  CompareTitle,
  ControlsRow,
  FieldBlock,
  FieldLabel,
  FilterForm,
  InlineError,
  LoadingText,
  PlayerRow,
  SelectInput,
  TextInput,
  ToggleButton,
  ToggleRow,
  VsLabel,
} from "./styles/comparePageStyles";

const playerOptions = loadComparePlayerOptions();

const pickFieldError = (
  fieldName: keyof CompareFormValues,
  formError: ZodError | null,
): string | undefined => {
  if (formError === null) {
    return undefined;
  }

  const issue = formError.issues.find((item) => item.path[0] === fieldName);
  return issue?.message;
};

const syncCompareFormFields = (
  form: ReturnType<typeof useForm>,
  values: CompareFormValues,
): void => {
  form.setFieldValue("playerIdA", values.playerIdA);
  form.setFieldValue("playerIdB", values.playerIdB);
  form.setFieldValue("stat", values.stat);
  form.setFieldValue("line", values.line);
  form.setFieldValue("lastN", values.lastN);
};

export const ComparePage = (): ReactElement => {
  const searchParams = useSearchParams();
  const formFromUrl = useMemo(
    () =>
      mergeCompareFormFromSearchParams(
        new URLSearchParams(searchParams.toString()),
      ),
    [searchParams],
  );
  const [queryInput, setQueryInput] = useState<CompareFormValues>(formFromUrl);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const compareQuery = useQuery({
    queryKey: [
      "compare",
      queryInput.playerIdA,
      queryInput.playerIdB,
      queryInput.stat,
      queryInput.line,
      queryInput.lastN,
    ],
    queryFn: async () => {
      const result = await fetchCompare({
        playerIdA: Number(queryInput.playerIdA),
        playerIdB: Number(queryInput.playerIdB),
        stat: queryInput.stat,
        line: queryInput.line,
        lastN: queryInput.lastN,
      });

      if (!result.ok) {
        throw new Error("request_failed");
      }

      return result.data;
    },
  });

  const applyCompareInput = (value: CompareFormValues): void => {
    const parsed = compareFormSchema.safeParse(value);

    if (parsed.success) {
      setQueryInput(parsed.data);
    }
  };

  const form = useForm({
    defaultValues: formFromUrl,
    onSubmit: async ({ value }) => {
      setSubmitAttempted(true);
      applyCompareInput(value);
    },
  });

  useEffect(() => {
    setQueryInput(formFromUrl);
    syncCompareFormFields(form, formFromUrl);
    // form is stable; sync when the URL-driven defaults change.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync form when URL query changes
  }, [formFromUrl]);

  const submitParsedError = (): ZodError | null => {
    if (!submitAttempted) {
      return null;
    }

    const parsed = compareFormSchema.safeParse(form.state.values);
    return parsed.success ? null : parsed.error;
  };

  const formError = submitParsedError();
  const compareData = compareQuery.data ?? null;
  const loading = compareQuery.isFetching;
  const requestError =
    compareQuery.isError && !compareQuery.isFetching
      ? "Could not load compare data. Try again."
      : null;

  const playerLabels = useMemo(
    () => ({
      a: resolveComparePlayerLabel({
        playerId: Number(queryInput.playerIdA),
        options: playerOptions,
      }),
      b: resolveComparePlayerLabel({
        playerId: Number(queryInput.playerIdB),
        options: playerOptions,
      }),
    }),
    [queryInput.playerIdA, queryInput.playerIdB],
  );

  return (
    <>
      <MarketingNav howItWorksHref="/#how-it-works" />
      <ComparePageFrame>
      <CompareTitle data-prophover-compare-title="">Compare players</CompareTitle>
      <CompareSubtitle>
        Side-by-side hit rates for the same prop line on Hoverate.
      </CompareSubtitle>

      <FilterForm
        data-prophover-compare-form=""
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <PlayerRow>
          <form.Field name="playerIdA">
            {(field) => (
              <FieldBlock>
                <FieldLabel htmlFor="prophover-compare-player-a">Player A</FieldLabel>
                <SelectInput
                  id="prophover-compare-player-a"
                  value={field.state.value}
                  onChange={(event) => {
                    field.handleChange(event.target.value);
                  }}
                >
                  {playerOptions.map((option) => (
                    <option key={option.id} value={String(option.id)}>
                      {option.label}
                    </option>
                  ))}
                </SelectInput>
                {pickFieldError("playerIdA", formError) ? (
                  <InlineError>{pickFieldError("playerIdA", formError)}</InlineError>
                ) : null}
              </FieldBlock>
            )}
          </form.Field>

          <VsLabel aria-hidden="true">vs</VsLabel>

          <form.Field name="playerIdB">
            {(field) => (
              <FieldBlock>
                <FieldLabel htmlFor="prophover-compare-player-b">Player B</FieldLabel>
                <SelectInput
                  id="prophover-compare-player-b"
                  value={field.state.value}
                  onChange={(event) => {
                    field.handleChange(event.target.value);
                  }}
                >
                  {playerOptions.map((option) => (
                    <option key={option.id} value={String(option.id)}>
                      {option.label}
                    </option>
                  ))}
                </SelectInput>
              </FieldBlock>
            )}
          </form.Field>
        </PlayerRow>

        <ControlsRow>
          <form.Field name="stat">
            {(field) => (
              <FieldBlock>
                <FieldLabel htmlFor="prophover-compare-stat">Stat</FieldLabel>
                <SelectInput
                  id="prophover-compare-stat"
                  value={field.state.value}
                  onChange={(event) => {
                    const next = event.target.value;
                    if (isStatKey(next)) {
                      field.handleChange(next);
                    }
                  }}
                >
                  {STAT_KEYS.map((statKey) => (
                    <option key={statKey} value={statKey}>
                      {statKey.toUpperCase()}
                    </option>
                  ))}
                </SelectInput>
              </FieldBlock>
            )}
          </form.Field>

          <form.Field name="line">
            {(field) => (
              <FieldBlock>
                <FieldLabel htmlFor="prophover-compare-line">Line</FieldLabel>
                <TextInput
                  id="prophover-compare-line"
                  type="number"
                  step="0.5"
                  value={field.state.value}
                  onChange={(event) => {
                    field.handleChange(event.target.valueAsNumber);
                  }}
                />
                {pickFieldError("line", formError) ? (
                  <InlineError>{pickFieldError("line", formError)}</InlineError>
                ) : null}
              </FieldBlock>
            )}
          </form.Field>

          <form.Field name="lastN">
            {(field) => (
              <FieldBlock>
                <FieldLabel>Window</FieldLabel>
                <ToggleRow data-prophover-compare-last-n="">
                  <ToggleButton
                    type="button"
                    $selected={field.state.value === 5}
                    onClick={() => {
                      field.handleChange(5);
                      applyCompareInput({ ...form.state.values, lastN: 5 });
                    }}
                  >
                    Last 5
                  </ToggleButton>
                  <ToggleButton
                    type="button"
                    $selected={field.state.value === 10}
                    onClick={() => {
                      field.handleChange(10);
                      applyCompareInput({ ...form.state.values, lastN: 10 });
                    }}
                  >
                    Last 10
                  </ToggleButton>
                </ToggleRow>
              </FieldBlock>
            )}
          </form.Field>

          <ApplyButton type="submit">Update</ApplyButton>
        </ControlsRow>
      </FilterForm>

      {submitAttempted && formError ? (
        <InlineError data-prophover-compare-form-error="">
          {formFieldErrorMessage(formError.issues)}
        </InlineError>
      ) : null}

      {requestError ? (
        <InlineError data-prophover-compare-error="">{requestError}</InlineError>
      ) : null}

      {loading ? <LoadingText>Loading compare…</LoadingText> : null}

      {compareData && !loading ? (
        <CardsRow data-prophover-compare-results="">
          <ComparePlayerCard
            playerName={playerLabels.a}
            side={compareData.playerA}
            stat={compareData.stat}
            line={compareData.line}
            lastN={compareData.filters.lastN ?? queryInput.lastN}
            dataProphoverCard="a"
          />
          <ComparePlayerCard
            playerName={playerLabels.b}
            side={compareData.playerB}
            stat={compareData.stat}
            line={compareData.line}
            lastN={compareData.filters.lastN ?? queryInput.lastN}
            dataProphoverCard="b"
          />
        </CardsRow>
      ) : null}
      </ComparePageFrame>
    </>
  );
};