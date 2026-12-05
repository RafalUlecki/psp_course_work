"use client";

import { useForm, useStore } from "@tanstack/react-form";
import { useMemo, useState, type ReactElement } from "react";
import type { ZodError } from "zod";

import { COMPARE_DEMO_LINE } from "@/src/lib/web/compare/demoDefaults";
import { buildShareUrlStub } from "@/src/lib/domains/share/buildShareUrlStub";
import { copyTextToClipboard } from "@/src/lib/domains/share/copyTextToClipboard";
import { formatShareSummaryText } from "@/src/lib/domains/share/formatShareSummaryText";
import {
  shareDemoFormSchema,
  shareDemoFormValuesToModel,
  type ShareDemoFormValues,
} from "@/src/lib/domains/share/shareDemoSchema";
import { formFieldErrorMessage } from "@/src/lib/platform/zod/firstZodIssueMessage";

import { ShareCard } from "./components/ShareCard";
import {
  CopyStatus,
  CopySummaryButton,
  DemoPanel,
  FieldBlock,
  FieldError,
  PreviewColumn,
  SharePageFrame,
  SharePageLayout,
  SharePageSubtitle,
  SharePageTitle,
  TextInput,
} from "./styles/sharePageStyles";

const DEFAULT_DEMO_VALUES: ShareDemoFormValues = {
  playerName: "LeBron James",
  stat: "PTS",
  line: COMPARE_DEMO_LINE,
  hits: 7,
  n: 10,
  gameHitsPattern: "1011011101",
};

const pickFieldError = (
  fieldName: keyof ShareDemoFormValues,
  formError: ZodError | null,
): string | undefined => {
  if (formError === null) {
    return undefined;
  }

  const issue = formError.issues.find((item) => item.path[0] === fieldName);
  return issue?.message;
};

export const SharePage = (): ReactElement => {
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [formError, setFormError] = useState<ZodError | null>(null);

  const form = useForm({
    defaultValues: DEFAULT_DEMO_VALUES,
    onSubmit: async () => {
      // Preview updates live; submit is used only for copy.
    },
  });

  const liveValues = useStore(form.store, (state) => state.values);

  const model = useMemo(() => {
    const parsed = shareDemoFormSchema.safeParse(liveValues);
    if (!parsed.success) {
      return shareDemoFormValuesToModel(DEFAULT_DEMO_VALUES);
    }

    return shareDemoFormValuesToModel(parsed.data);
  }, [liveValues]);

  const handleCopy = async (): Promise<void> => {
    const parsed = shareDemoFormSchema.safeParse(form.state.values);
    if (!parsed.success) {
      setFormError(parsed.error);
      setCopyStatus("Fix the form errors before copying.");
      return;
    }

    setFormError(null);
    const nextModel = shareDemoFormValuesToModel(parsed.data);
    const summary = formatShareSummaryText(nextModel);
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const urlStub =
      origin.length > 0
        ? buildShareUrlStub({ origin, model: nextModel })
        : "";
    const clipboardText =
      urlStub.length > 0 ? `${summary}\n${urlStub}` : summary;

    const result = await copyTextToClipboard(clipboardText);
    if (result.ok) {
      setCopyStatus("Copied summary to clipboard.");
      return;
    }

    setCopyStatus("Could not copy. Select the card text manually.");
  };

  const showErrors = formError !== null;

  return (
    <SharePageFrame>
      <SharePageLayout>
        <PreviewColumn>
          <div>
            <SharePageTitle>Share card preview</SharePageTitle>
            <SharePageSubtitle>
              400px Ink summary card for screenshots and copy. Edit the demo
              fields to see the card update.
            </SharePageSubtitle>
          </div>
          <ShareCard model={model} />
        </PreviewColumn>
        <DemoPanel aria-labelledby="share-demo-heading">
          <SharePageTitle id="share-demo-heading">Demo props</SharePageTitle>
          <form.Field name="playerName">
            {(field) => (
              <FieldBlock>
                Player
                <TextInput
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    field.handleChange(event.target.value);
                    setFormError(null);
                  }}
                  data-hoverate-share-field-player=""
                />
                {showErrors ? (
                  <FieldError>
                    {pickFieldError("playerName", formError)}
                  </FieldError>
                ) : null}
              </FieldBlock>
            )}
          </form.Field>
          <form.Field name="stat">
            {(field) => (
              <FieldBlock>
                Stat
                <TextInput
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    field.handleChange(event.target.value);
                    setFormError(null);
                  }}
                  data-hoverate-share-field-stat=""
                />
              </FieldBlock>
            )}
          </form.Field>
          <form.Field name="line">
            {(field) => (
              <FieldBlock>
                Line
                <TextInput
                  name={field.name}
                  type="number"
                  step="0.5"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    field.handleChange(Number(event.target.value));
                    setFormError(null);
                  }}
                  data-hoverate-share-field-line=""
                />
                {showErrors ? (
                  <FieldError>{pickFieldError("line", formError)}</FieldError>
                ) : null}
              </FieldBlock>
            )}
          </form.Field>
          <form.Field name="hits">
            {(field) => (
              <FieldBlock>
                Hits
                <TextInput
                  name={field.name}
                  type="number"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    field.handleChange(Number(event.target.value));
                    setFormError(null);
                  }}
                  data-hoverate-share-field-hits=""
                />
                {showErrors ? (
                  <FieldError>{pickFieldError("hits", formError)}</FieldError>
                ) : null}
              </FieldBlock>
            )}
          </form.Field>
          <form.Field name="n">
            {(field) => (
              <FieldBlock>
                Games (n)
                <TextInput
                  name={field.name}
                  type="number"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    field.handleChange(Number(event.target.value));
                    setFormError(null);
                  }}
                  data-hoverate-share-field-n=""
                />
                {showErrors ? (
                  <FieldError>{pickFieldError("n", formError)}</FieldError>
                ) : null}
              </FieldBlock>
            )}
          </form.Field>
          <form.Field name="gameHitsPattern">
            {(field) => (
              <FieldBlock>
                Hit strip (0/1, length n)
                <TextInput
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    field.handleChange(event.target.value);
                    setFormError(null);
                  }}
                  inputMode="numeric"
                  pattern="[01]*"
                  data-hoverate-share-field-strip=""
                />
                {showErrors && formError !== null ? (
                  <FieldError>
                    {pickFieldError("gameHitsPattern", formError) ??
                      formFieldErrorMessage(formError.issues)}
                  </FieldError>
                ) : null}
              </FieldBlock>
            )}
          </form.Field>
          <CopySummaryButton
            type="button"
            data-hoverate-share-copy=""
            onClick={() => {
              void handleCopy();
            }}
          >
            Copy summary
          </CopySummaryButton>
          {copyStatus !== null ? (
            <CopyStatus data-hoverate-share-copy-status="">
              {copyStatus}
            </CopyStatus>
          ) : null}
        </DemoPanel>
      </SharePageLayout>
    </SharePageFrame>
  );
};