"use client";

import { useForm } from "@tanstack/react-form";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type ReactElement } from "react";

import { browserAuthAccessExpiresHandoffStorage } from "@/src/lib/authWeb/browserAuthAccessExpiresHandoffStorage";
import { browserAuthRefreshHandoffStorage } from "@/src/lib/authWeb/browserAuthRefreshHandoffStorage";
import { browserAuthTokenStorage } from "@/src/lib/authWeb/browserAuthTokenStorage";
import { completeExtensionSignInHandoff } from "@/src/lib/authWeb/completeExtensionSignInHandoff";
import { markExtensionHandoffComplete } from "@/src/lib/authWeb/extensionHandoffSessionStorage";
import { REGISTER_API_PATH } from "psp_course_work/shared/api/paths";

import {
  AUTH_SIGN_IN_PATH,
  REGISTER_EMAIL_TAKEN_UI_ERROR,
  REGISTER_UNEXPECTED_UI_ERROR,
  SIGN_IN_NETWORK_UI_ERROR,
} from "@/src/lib/authWeb/constants";
import { getSignInRedirectTarget } from "@/src/lib/authWeb/getSignInRedirectTarget";
import { AuthFlowQueryParam } from "@/src/lib/authWeb/authFlowQueryParam";
import { isExtensionAuthFlow } from "@/src/lib/authWeb/isExtensionAuthFlow";
import { postWebRegister } from "@/src/lib/authWeb/postWebRegister";
import { registerFormSchema } from "@/src/lib/authWeb/registerFormSchema";
import { resolvePostLoginPath } from "@/src/lib/authWeb/resolvePostLoginPath";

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

export const RegisterPage = (): ReactElement => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const flowSearchParams = useMemo(
    () => new URLSearchParams(searchParams.toString()),
    [searchParams],
  );
  const signInHref = buildAuthPathWithQuery({
    pathname: AUTH_SIGN_IN_PATH,
    searchParams: flowSearchParams,
  });
  const [emailTaken, setEmailTaken] = useState(false);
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
      setEmailTaken(false);
      setSubmitError(null);
      const parsed = registerFormSchema.safeParse(value);

      if (!parsed.success) {
        return;
      }

      const registered = await postWebRegister({
        email: parsed.data.email,
        password: parsed.data.password,
        registerPath: REGISTER_API_PATH,
        fetchImpl: fetch,
      });

      if (!registered.ok) {
        if (registered.kind === "email_taken") {
          setEmailTaken(true);
        } else if (registered.kind === "network") {
          setSubmitError(SIGN_IN_NETWORK_UI_ERROR);
        } else if (registered.kind === "validation") {
          setSubmitError(registered.message);
        } else {
          setSubmitError(REGISTER_UNEXPECTED_UI_ERROR);
        }
        return;
      }

      browserAuthTokenStorage.writeToken(registered.token);

      if (
        isExtensionAuthFlow(flowSearchParams.get(AuthFlowQueryParam.ext))
      ) {
        browserAuthRefreshHandoffStorage.writeRefreshToken(
          registered.refreshToken,
        );
        browserAuthAccessExpiresHandoffStorage.writeAccessExpiresAt(
          registered.accessExpiresAt,
        );
        const handoff = await completeExtensionSignInHandoff({
          searchParams: flowSearchParams,
          token: registered.token,
          refreshToken: registered.refreshToken,
          accessExpiresAt: registered.accessExpiresAt,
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

  const fieldHasError = (fieldErrors: string[]): boolean =>
    fieldErrors.length > 0 || emailTaken;

  return (
    <AuthPageFrame>
      <PropHoverMascot />
      <AuthTitle>Create account</AuthTitle>
      <AuthHelperText>
        Register to use Hoverate with your own workspace.
      </AuthHelperText>
      <AuthForm
        data-prophover-register-form=""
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
              const parsed = registerFormSchema.shape.email.safeParse(value);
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
                <FieldLabel htmlFor="prophover-register-email">Email</FieldLabel>
                <TextInput
                  id="prophover-register-email"
                  name={field.name}
                  type="email"
                  autoComplete="email"
                  value={field.state.value}
                  $hasError={fieldHasError(errors)}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    setEmailTaken(false);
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
              const parsed = registerFormSchema.shape.password.safeParse(value);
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
                <FieldLabel htmlFor="prophover-register-password">
                  Password
                </FieldLabel>
                <TextInput
                  id="prophover-register-password"
                  name={field.name}
                  type="password"
                  autoComplete="new-password"
                  value={field.state.value}
                  $hasError={fieldHasError(errors)}
                  onBlur={field.handleBlur}
                  onChange={(event) => {
                    setEmailTaken(false);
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

        {emailTaken ? (
          <InlineErrorRow data-prophover-auth-error="">
            <ErrorIcon>!</ErrorIcon>
            <span>{REGISTER_EMAIL_TAKEN_UI_ERROR}</span>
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
                {isSubmitting ? "Creating account…" : "Create account"}
              </SubmitButton>
            </SubmitButtonWrap>
          )}
        </form.Subscribe>
      </AuthForm>
      <AuthFooterText>
        Already have an account?{" "}
        <AuthInlineLink href={signInHref}>Sign in</AuthInlineLink>
      </AuthFooterText>
    </AuthPageFrame>
  );
};