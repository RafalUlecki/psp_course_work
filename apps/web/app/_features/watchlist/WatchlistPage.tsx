"use client";

import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactElement } from "react";
import type { ZodError } from "zod";

import { useBrowserAuthToken } from "@/app/_app/hooks/useBrowserAuthToken";
import { MARKETING_NAV_DEFAULT_HOW_IT_WORKS_HREF } from "@/src/lib/web/marketing/marketingNavLinks";
import { badResponseStatus } from "@/src/lib/web/api/fetchJsonApiResult";
import { buildSignInPathWithReturn } from "@/src/lib/web/auth/navigation/buildSignInPathWithReturn";
import { signInAfterUnauthorized } from "@/src/lib/web/auth/navigation/signInAfterUnauthorized";
import { loadComparePlayerOptions } from "@/src/lib/web/compare/loadComparePlayerOptions";
import { resolveComparePlayerLabel } from "@/src/lib/web/compare/resolveComparePlayerLabel";
import { fetchUserPreferences } from "@/src/lib/web/userPreferences/fetchUserPreferences";
import { patchUserPreferences } from "@/src/lib/web/userPreferences/patchUserPreferences";
import {
  userPreferencesFormSchema,
  type UserPreferencesFormValues,
} from "@/src/lib/web/userPreferences/userPreferencesFormSchema";
import { buildCompareHref } from "@/src/lib/web/watchlist/buildCompareHref";
import { WATCHLIST_PATH } from "@/src/lib/web/watchlist/constants";
import { fetchWatchlist } from "@/src/lib/web/watchlist/fetchWatchlist";
import { removeWatchlistPlayer } from "@/src/lib/web/watchlist/removeWatchlistPlayer";

import { MarketingNav } from "../marketing/MarketingNav";
import {
  EmptyCopy,
  EmptyState,
  EmptyTitle,
  FieldBlock,
  FieldLabel,
  InlineError,
  ItemActions,
  ItemList,
  ItemRow,
  LoadingText,
  PlayerName,
  PreferencesCard,
  PreferencesForm,
  PreferencesHeading,
  RemoveButton,
  SaveButton,
  SecondaryButton,
  SuccessNote,
  ToggleButton,
  ToggleRow,
  WatchlistPageFrame,
  WatchlistSubtitle,
  WatchlistTitle,
} from "./styles/watchlistPageStyles";

const WATCHLIST_QUERY_KEY = ["watchlist-page"] as const;
const USER_PREFERENCES_QUERY_KEY = ["user-preferences"] as const;

const playerOptions = loadComparePlayerOptions();

const pickDefaultLastNError = (formError: ZodError | null): string | undefined => {
  if (formError === null) {
    return undefined;
  }

  const issue = formError.issues.find((item) => item.path[0] === "defaultLastN");
  return issue?.message;
};

export const WatchlistPage = (): ReactElement => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const authToken = useBrowserAuthToken();
  const authReady = authToken !== null;
  const [prefsSubmitAttempted, setPrefsSubmitAttempted] = useState(false);
  const [prefsSaveError, setPrefsSaveError] = useState<string | null>(null);
  const [prefsSaveSuccess, setPrefsSaveSuccess] = useState(false);
  const [removingPlayerId, setRemovingPlayerId] = useState<number | null>(null);

  useEffect(() => {
    if (authToken !== null) {
      return;
    }

    router.replace(buildSignInPathWithReturn({ returnPath: WATCHLIST_PATH }));
  }, [authToken, router]);

  const watchlistQuery = useQuery({
    queryKey: WATCHLIST_QUERY_KEY,
    enabled: authReady,
    queryFn: async () => {
      const result = await fetchWatchlist();

      if (!result.ok) {
        if (badResponseStatus(result) === 401) {
          router.replace(signInAfterUnauthorized({ returnPath: WATCHLIST_PATH }));
        }
        throw new Error("watchlist_failed");
      }

      return result.data;
    },
  });

  const preferencesQuery = useQuery({
    queryKey: USER_PREFERENCES_QUERY_KEY,
    enabled: authReady,
    queryFn: async () => {
      const result = await fetchUserPreferences();

      if (!result.ok) {
        if (badResponseStatus(result) === 401) {
          router.replace(signInAfterUnauthorized({ returnPath: WATCHLIST_PATH }));
        }
        throw new Error("preferences_failed");
      }

      return result.data;
    },
  });

  const prefsForm = useForm({
    defaultValues: {
      defaultLastN: 10,
    } as UserPreferencesFormValues,
    onSubmit: async ({ value }) => {
      setPrefsSubmitAttempted(true);
      setPrefsSaveError(null);
      setPrefsSaveSuccess(false);

      const parsed = userPreferencesFormSchema.safeParse(value);

      if (!parsed.success) {
        return;
      }

      const saved = await patchUserPreferences({
        defaultLastN: parsed.data.defaultLastN,
      });

      if (!saved.ok) {
        if (badResponseStatus(saved) === 401) {
          setPrefsSaveError("You are signed out. Sign in and try again.");
          router.replace(signInAfterUnauthorized({ returnPath: WATCHLIST_PATH }));
          return;
        }

        setPrefsSaveError("Could not save your preference. Try again.");
        return;
      }

      await queryClient.invalidateQueries({
        queryKey: USER_PREFERENCES_QUERY_KEY,
      });
      setPrefsSaveSuccess(true);
    },
  });

  useEffect(() => {
    const saved = preferencesQuery.data?.defaultLastN;

    if (saved === undefined) {
      return;
    }

    prefsForm.setFieldValue("defaultLastN", saved);
    // prefsForm is stable; we only sync when the server value changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync server defaultLastN once loaded
  }, [preferencesQuery.data?.defaultLastN]);

  const removeMutation = useMutation({
    mutationFn: async (playerId: number) => {
      setRemovingPlayerId(playerId);
      const result = await removeWatchlistPlayer({ playerId });

      if (!result.ok) {
        const status = badResponseStatus(result);
        throw new Error(status === null ? "network" : String(status));
      }
    },
    onSettled: async () => {
      setRemovingPlayerId(null);
      await queryClient.invalidateQueries({ queryKey: WATCHLIST_QUERY_KEY });
    },
  });

  const prefsFormError = (): ZodError | null => {
    if (!prefsSubmitAttempted) {
      return null;
    }

    const parsed = userPreferencesFormSchema.safeParse(prefsForm.state.values);
    return parsed.success ? null : parsed.error;
  };

  const items = watchlistQuery.data?.items ?? [];
  const loading = authReady && watchlistQuery.isFetching && items.length === 0;

  return (
    <>
      <MarketingNav howItWorksHref={MARKETING_NAV_DEFAULT_HOW_IT_WORKS_HREF} />
      <WatchlistPageFrame>
      <WatchlistTitle data-hoverate-watchlist-title="">
        Watchlist
      </WatchlistTitle>
      <WatchlistSubtitle>
        Your starred players on Hoverate — personal to your account.
      </WatchlistSubtitle>

      <PreferencesCard data-hoverate-user-default-last-n="">
        <PreferencesHeading>Default last N</PreferencesHeading>
        <PreferencesForm
          onSubmit={(event) => {
            event.preventDefault();
            void prefsForm.handleSubmit();
          }}
        >
          <prefsForm.Field name="defaultLastN">
            {(field) => (
              <FieldBlock>
                <FieldLabel>Window</FieldLabel>
                <ToggleRow>
                  <ToggleButton
                    type="button"
                    $selected={field.state.value === 5}
                    onClick={() => {
                      field.handleChange(5);
                    }}
                  >
                    Last 5
                  </ToggleButton>
                  <ToggleButton
                    type="button"
                    $selected={field.state.value === 10}
                    onClick={() => {
                      field.handleChange(10);
                    }}
                  >
                    Last 10
                  </ToggleButton>
                </ToggleRow>
                {pickDefaultLastNError(prefsFormError()) ? (
                  <InlineError>
                    {pickDefaultLastNError(prefsFormError())}
                  </InlineError>
                ) : null}
              </FieldBlock>
            )}
          </prefsForm.Field>
          <SaveButton
            type="submit"
            disabled={prefsForm.state.isSubmitting}
          >
            Save
          </SaveButton>
        </PreferencesForm>
        {prefsSaveError ? <InlineError>{prefsSaveError}</InlineError> : null}
        {prefsSaveSuccess ? (
          <SuccessNote>Saved your default last N.</SuccessNote>
        ) : null}
        {preferencesQuery.isError && !preferencesQuery.isFetching ? (
          <InlineError>Could not load your preference. Refresh to retry.</InlineError>
        ) : null}
      </PreferencesCard>

      {loading ? <LoadingText>Loading watchlist…</LoadingText> : null}

      {!loading && items.length === 0 ? (
        <EmptyState data-hoverate-watchlist-empty="">
          <EmptyTitle>No starred players yet</EmptyTitle>
          <EmptyCopy>
            Star players with the Hoverate extension on a supported event page.
            They will
            show up here for quick compare and remove — hit rates stay on the
            hover card only.
          </EmptyCopy>
        </EmptyState>
      ) : null}

      {items.length > 0 ? (
        <ItemList data-hoverate-watchlist-list="">
          {items.map((item) => {
            const label = resolveComparePlayerLabel({
              playerId: item.playerId,
              options: playerOptions,
            });

            return (
              <ItemRow key={item.id} data-hoverate-watchlist-item="">
                <PlayerName>{label}</PlayerName>
                <ItemActions>
                  <SecondaryButton
                    href={buildCompareHref({ playerId: item.playerId })}
                  >
                    Compare
                  </SecondaryButton>
                  <RemoveButton
                    type="button"
                    disabled={
                      removeMutation.isPending &&
                      removingPlayerId === item.playerId
                    }
                    onClick={() => {
                      void removeMutation.mutate(item.playerId);
                    }}
                  >
                    Remove
                  </RemoveButton>
                </ItemActions>
              </ItemRow>
            );
          })}
        </ItemList>
      ) : null}

      <WatchlistSubtitle as="p" style={{ marginTop: 24 }}>
        <Link href="/compare">Open compare</Link> or use the extension hover
        card to manage stars.
      </WatchlistSubtitle>
      </WatchlistPageFrame>
    </>
  );
};