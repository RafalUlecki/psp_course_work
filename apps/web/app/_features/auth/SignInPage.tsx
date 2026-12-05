"use client";

import { useForm } from "@tanstack/react-form";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactElement } from "react";

import { browserAuthAccessExpiresHandoffStorage } from "@/src/lib/authWeb/browserAuthAccessExpiresHandoffStorage";
import { browserAuthRefreshHandoffStorage } from "@/src/lib/authWeb/browserAuthRefreshHandoffStorage";
import { browserAuthTokenStorage } from "@/src/lib/authWeb/browserAuthTokenStorage";
import { completeExtensionSignInHandoff } from "@/src/lib/authWeb/completeExtensionSignInHandoff";
import { markExtensionHandoffComplete } from "@/src/lib/authWeb/extensionHandoffSessionStorage";
import { AuthFlowQueryParam } from "@/src/lib/authWeb/authFlowQueryParam";
import { isExtensionAuthFlow } from "@/src/lib/authWeb/isExtensionAuthFlow";
import { LOGIN_API_PATH } from "psp_course_work/shared/api/paths";

import {
  AUTH_REGISTER_PATH,
  SIGN_IN_NETWORK_UI_ERROR,
  SIGN_IN_UNEXPECTED_UI_ERROR,
  WRONG_CREDENTIALS_UI_ERROR,
} from "@/src/lib/authWeb/constants";
import { getSignInRedirectTarget } from "@/src/lib/authWeb/getSignInRedirectTarget";
import { resolvePostLoginPath } from "@/src/lib/authWeb/resolvePostLoginPath";
import { postWebLogin } from "@/src/lib/authWeb/postWebLogin";
import { signInFormSchema } from "@/src/lib/authWeb/signInFormSchema";

import { AuthPageFrame } from "./components/AuthPageFrame";
import { PropHoverMascot } from "./components/PropHoverMascot";
import { getBrowserChromeRuntime } from "./utils/getBrowserChromeRuntime";
import {
  AuthFooterText,
  AuthForm,
  AuthHelperText,
  AuthInlineLink,
  AuthTitle,
  ErrorIcon,
  FieldBlock,
  FieldLabel,
  InlineErrorRow,
  SubmitButton,
  SubmitButtonWrap,
  TextInput,
} from "./styles/authLayoutStyles";

const firstSchemaError = (issues: { message: string }[]): string =>
  issues[0]?.message ?? "Invalid value.";

const buildAuthPathWithQuery = (props: {
  pathname: string;
  searchParams: URLSearchParams;
}): string => {
  const { pathname, searchParams } = props;
  const query = searchParams.toString();
  return query.length > 0 ? `${pathname}?${query}` : pathname;
};

export const SignInPage = (): ReactElement => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const flowSearchParams = useMemo(
    () => new URLSearchParams(searchParams.toString()),
    [searchParams],
  );
  const [wrongCredentials, setWrongCredentials] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const redirectTarget = getSignInRedirectTarget({
      hasStoredToken: browserAuthTokenStorage.readToken() !== null,
      searchParams: flowSearchParams,
    });

    if (redirectTarget === null) {
      return;
    }

    router.replace(resolvePostLoginPath({ searchParams: flowSearchParams }));
  }, [flowSearchParams, router]);

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    onSubmit: async ({ value }) => {
      setWrongCredentials(false);
      setSubmitError(null);
      const parsed = signInFormSchema.safeParse(value);

      if (!parsed.success) {
        return;
      }

      const login = await postWebLogin({
        email: parsed.data.email,
        password: parsed.data.password,
        loginPath: LOGIN_API_PATH,
        fetchImpl: fetch,
      });

      if (!login.ok) {
        if (login.kind === "invalid_credentials") {
          setWrongCredentials(true);
        } else if (login.kind === "network") {
          setSubmitError(SIGN_IN_NETWORK_UI_ERROR);
        } else {
          setSubmitError(SIGN_IN_UNEXPECTED_UI_ERROR);
        }
        return;
      }

      browserAuthTokenStorage.writeToken(login.token);

      if (
        isExtensionAuthFlow(flowSearchParams.get(AuthFlowQueryParam.ext))
      ) {
        browserAuthRefreshHandoffStorage.writeRefreshToken(login.refreshToken);
        browserAuthAccessExpiresHandoffStorage.writeAccessExpiresAt(
          login.accessExpiresAt,
        );
        const handoff = await completeExtensionSignInHandoff({
          searchParams: flowSearchParams,
          token: login.token,
          refreshToken: login.refreshToken,
          accessExpiresAt: login.accessExpiresAt,
          chromeRuntime: getBrowserChromeRuntime(),
        });
        browserAuthRefreshHandoffStorage.clearRefreshToken();
        browserAuthAccessExpiresHandoffStorage.clearAccessExpiresAt();
        if (handoff.handoff?.ok === true) {
          markExtensionHandoffComplete();
        }
      }

      router.replace(
        resolvePostLoginPath({ searchParams: flowSearchParams }),
      );
    },
  });

  const registerHref = buildAuthPathWithQuery({
    pathname: AUTH_REGISTER_PATH,
    searchParams: flowSearchParams,
  });

  const fieldHasError = (fieldErrors: string[]): boolean =>
    fieldErrors.length > 0 || wrongCredentials;

  return (
    <AuthPageFrame>
      <PropHoverMascot />
      <AuthTitle>Sign in</AuthTitle>
      <AuthHelperText>
        Use your Hoverate account to sign in.
      </AuthHelperText>
      <AuthForm
        data-prophover-sign-in-form=""
        onSubmit={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void form.handleSubmit();
        }}
      >
        <form.Field
          name="email"
          validators={{
            onSubmit: ({ value }) => {
              const parsed = signInFormSchema.shape.email.safeParse(value);
              return parsed.success
                ? undefined
                : firstSchemaError(parsed.error.issues);
            },
          }}
        >
          {(field) => {
            const errors = field.state.meta.errors.filter(
              (message): message is string => typeof message === "string",
            );

            return (
              <FieldBlock>
                <FieldLabel htmlFor="prophover-sign-in-email">Email</FieldLabel>
                <TextInput
                  id="prophover-sign-in-email"
                  name={field.name}
                  type="email"
                  autoComplete="email"
                  value={field.state.value}
                  $hasError={fieldHasError(errors)}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    setWrongCredentials(false);
                    field.handleChange(event.target.value);
                  }}
                />
                {errors[0] !== undefined ? (
                  <InlineErrorRow>
                    <ErrorIcon>!</ErrorIcon>
                    <span>{errors[0]}</span>
                  </InlineErrorRow>
                ) : null}
              </FieldBlock>
            );
          }}
        </form.Field>

        <form.Field
          name="password"
          validators={{
            onSubmit: ({ value }) => {
              const parsed = signInFormSchema.shape.password.safeParse(value);
              return parsed.success
                ? undefined
                : firstSchemaError(parsed.error.issues);
            },
          }}
        >
          {(field) => {
            const errors = field.state.meta.errors.filter(
              (message): message is string => typeof message === "string",
            );

            return (
              <FieldBlock>
                <FieldLabel htmlFor="prophover-sign-in-password">
                  Password
                </FieldLabel>
                <TextInput
                  id="prophover-sign-in-password"
                  name={field.name}
                  type="password"
                  autoComplete="current-password"
                  value={field.state.value}
                  $hasError={fieldHasError(errors)}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    setWrongCredentials(false);
                    field.handleChange(event.target.value);
                  }}
                />
                {errors[0] !== undefined ? (
                  <InlineErrorRow>
                    <ErrorIcon>!</ErrorIcon>
                    <span>{errors[0]}</span>
                  </InlineErrorRow>
                ) : null}
              </FieldBlock>
            );
          }}
        </form.Field>

        {wrongCredentials ? (
          <InlineErrorRow data-prophover-auth-error="">
            <ErrorIcon>!</ErrorIcon>
            <span>{WRONG_CREDENTIALS_UI_ERROR}</span>
          </InlineErrorRow>
        ) : null}

        {submitError !== null ? (
          <InlineErrorRow data-prophover-auth-error="">
            <ErrorIcon>!</ErrorIcon>
            <span>{submitError}</span>
          </InlineErrorRow>
        ) : null}

        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <SubmitButtonWrap>
              <SubmitButton type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Signing in…" : "Sign in"}
              </SubmitButton>
            </SubmitButtonWrap>
          )}
        </form.Subscribe>
      </AuthForm>
      <AuthFooterText>
        No account?{" "}
        <AuthInlineLink href={registerHref}>Create one</AuthInlineLink>
      </AuthFooterText>
    </AuthPageFrame>
  );
};