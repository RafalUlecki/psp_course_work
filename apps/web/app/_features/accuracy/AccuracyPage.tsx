"use client";

import { useForm } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useState, type ReactElement } from "react";
import type { ZodError } from "zod";

import { accuracyFormSchema } from "@/src/lib/accuracyWeb/accuracyFormSchema";
import { fetchAccuracy } from "@/src/lib/accuracyWeb/fetchAccuracy";

import {
  AccuracyPageFrame,
  AccuracySubtitle,
  AccuracyTitle,
  ApplyButton,
  BarFill,
  BarTrack,
  CalibrationTable,
  FieldBlock,
  FieldLabel,
  FilterForm,
  formatOptionalNumber,
  formatOptionalPercent,
  formatPercent,
  InlineError,
  LoadingText,
  StatHint,
  StatLabel,
  StatTile,
  StatValue,
  StatsRow,
  Td,
  TextInput,
  Th,
} from "./styles/accuracyPageStyles";

const DEFAULT_FROM = "2018-01-01";
const DEFAULT_TO = "2030-12-31";

const firstSchemaError = (issues: { message: string }[]): string =>
  issues[0]?.message ?? "Invalid value.";

const pickFieldError = (
  fieldName: "from" | "to",
  formError: ZodError | null,
): string | undefined => {
  if (formError === null) {
    return undefined;
  }

  const issue = formError.issues.find((item) => item.path[0] === fieldName);
  return issue?.message;
};

export const AccuracyPage = (): ReactElement => {
  const [formRange, setFormRange] = useState({
    from: DEFAULT_FROM,
    to: DEFAULT_TO,
  });
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const metricsQuery = useQuery({
    queryKey: ["accuracy", formRange.from, formRange.to],
    queryFn: async () => {
      const result = await fetchAccuracy({
        from: formRange.from,
        to: formRange.to,
      });

      if (!result.ok) {
        throw new Error("request_failed");
      }

      return result.data;
    },
  });

  const form = useForm({
    defaultValues: {
      from: DEFAULT_FROM,
      to: DEFAULT_TO,
    },
    onSubmit: async ({ value }) => {
      setSubmitAttempted(true);
      const parsed = accuracyFormSchema.safeParse(value);

      if (!parsed.success) {
        return;
      }

      setFormRange({
        from: parsed.data.from,
        to: parsed.data.to,
      });
    },
  });

  const submitParsedError = (): ZodError | null => {
    if (!submitAttempted) {
      return null;
    }

    const parsed = accuracyFormSchema.safeParse(form.state.values);
    return parsed.success ? null : parsed.error;
  };

  const metrics = metricsQuery.data ?? null;
  const loading = metricsQuery.isFetching;
  const requestError =
    metricsQuery.isError && !metricsQuery.isFetching
      ? "Could not load accuracy metrics. Try again."
      : null;

  return (
    <AccuracyPageFrame>
      <AccuracyTitle data-prophover-accuracy-title="">
        PropHover accuracy
      </AccuracyTitle>
      <AccuracySubtitle>
        How well shown hit rates match real game outcomes (settled predictions
        only).
      </AccuracySubtitle>

      <FilterForm
        data-prophover-accuracy-filter=""
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void form.handleSubmit();
        }}
      >
        <form.Field
          name="from"
          validators={{
            onSubmit: ({ value }) => {
              const parsed = accuracyFormSchema.shape.from.safeParse(value);
              return parsed.success
                ? undefined
                : firstSchemaError(parsed.error.issues);
            },
          }}
        >
          {(field) => {
            const parsedError = submitParsedError();
            const crossError = pickFieldError("from", parsedError ?? null);
            const fieldErrors = field.state.meta.errors.filter(
              (message): message is string => typeof message === "string",
            );
            const errorMessage = fieldErrors[0] ?? crossError;

            return (
              <FieldBlock>
                <FieldLabel htmlFor="prophover-accuracy-from">From</FieldLabel>
                <TextInput
                  id="prophover-accuracy-from"
                  type="date"
                  name={field.name}
                  value={field.state.value}
                  $hasError={errorMessage !== undefined}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
                {errorMessage !== undefined ? (
                  <InlineError>{errorMessage}</InlineError>
                ) : null}
              </FieldBlock>
            );
          }}
        </form.Field>

        <form.Field
          name="to"
          validators={{
            onSubmit: ({ value }) => {
              const parsed = accuracyFormSchema.shape.to.safeParse(value);
              return parsed.success
                ? undefined
                : firstSchemaError(parsed.error.issues);
            },
          }}
        >
          {(field) => {
            const parsedError = submitParsedError();
            const crossError = pickFieldError("to", parsedError ?? null);
            const fieldErrors = field.state.meta.errors.filter(
              (message): message is string => typeof message === "string",
            );
            const errorMessage = fieldErrors[0] ?? crossError;

            return (
              <FieldBlock>
                <FieldLabel htmlFor="prophover-accuracy-to">To</FieldLabel>
                <TextInput
                  id="prophover-accuracy-to"
                  type="date"
                  name={field.name}
                  value={field.state.value}
                  $hasError={errorMessage !== undefined}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
                {errorMessage !== undefined ? (
                  <InlineError>{errorMessage}</InlineError>
                ) : null}
              </FieldBlock>
            );
          }}
        </form.Field>

        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <ApplyButton type="submit" disabled={isSubmitting || loading}>
              Apply
            </ApplyButton>
          )}
        </form.Subscribe>
      </FilterForm>

      {requestError !== null ? (
        <InlineError data-prophover-accuracy-error="">
          {requestError}
        </InlineError>
      ) : null}

      {loading ? <LoadingText>Loading metrics…</LoadingText> : null}

      {metrics !== null && !loading ? (
        <>
          <StatsRow data-prophover-accuracy-stats="">
            <StatTile>
              <StatLabel>Accuracy</StatLabel>
              <StatValue>{formatOptionalPercent(metrics.accuracy)}</StatValue>
              <StatHint>
                {metrics.correct} / {metrics.settled} correct
              </StatHint>
            </StatTile>
            <StatTile>
              <StatLabel>Brier score</StatLabel>
              <StatValue>{formatOptionalNumber(metrics.brier)}</StatValue>
              <StatHint>Lower is better</StatHint>
            </StatTile>
            <StatTile>
              <StatLabel>Settled</StatLabel>
              <StatValue>{metrics.settled}</StatValue>
            </StatTile>
          </StatsRow>

          <CalibrationTable data-prophover-accuracy-calibration="">
            <thead>
              <tr>
                <Th>Range</Th>
                <Th>Count</Th>
                <Th>Shown avg</Th>
                <Th>Actual over rate</Th>
                <Th>Bar</Th>
              </tr>
            </thead>
            <tbody>
              {metrics.buckets.map((bucket) => (
                <tr key={bucket.range}>
                  <Td>{bucket.range}</Td>
                  <Td>{bucket.count}</Td>
                  <Td>{formatPercent(bucket.shownAvg)}</Td>
                  <Td>{formatPercent(bucket.actualOverRate)}</Td>
                  <Td>
                    <BarTrack aria-hidden>
                      <BarFill
                        $widthPercent={Math.round(bucket.actualOverRate * 100)}
                      />
                    </BarTrack>
                  </Td>
                </tr>
              ))}
            </tbody>
          </CalibrationTable>
        </>
      ) : null}
    </AccuracyPageFrame>
  );
};