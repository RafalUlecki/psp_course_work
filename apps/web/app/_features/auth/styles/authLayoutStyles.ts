"use client";

import Link from "next/link";
import styled from "styled-components";

import { authBrandTokens } from "./authBrandTokens";

export const AuthPageShell = styled.div`
  min-height: 100vh;
  background: ${authBrandTokens.paper};
  color: ${authBrandTokens.ink};
  font-family: inherit;
`;

export const AuthNav = styled.header`
  height: ${authBrandTokens.navHeightPx}px;
  display: flex;
  align-items: center;
  padding: 0 1.5rem;
  border-bottom: 1px solid ${authBrandTokens.border};
`;

export const AuthNavLockup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: ${(props) => props.theme.fontDisplay};
  font-weight: 700;
  font-size: 1.125rem;
  letter-spacing: -0.02em;
`;

export const AuthMain = styled.main`
  display: flex;
  justify-content: center;
  padding: 2.5rem 1rem 3rem;
`;

export const AuthColumn = styled.div`
  width: 100%;
  max-width: ${authBrandTokens.columnWidthPx}px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 1.25rem;
`;

export const AuthTitle = styled.h1`
  margin: 0;
  font-family: ${(props) => props.theme.fontDisplay};
  font-size: 30px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
`;

export const AuthHelperText = styled.p`
  margin: 0;
  font-size: 0.9375rem;
  line-height: 1.5;
  color: ${authBrandTokens.muted};
`;

export const AuthForm = styled.form`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 1rem;
  text-align: left;
`;

export const FieldBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
`;

export const FieldLabel = styled.label`
  font-size: 0.875rem;
  font-weight: 500;
`;

interface TextInputProps {
  $hasError: boolean;
}

export const TextInput = styled.input<TextInputProps>`
  box-sizing: border-box;
  width: 100%;
  height: 2.75rem;
  padding: 0 0.75rem;
  border-radius: 0.5rem;
  border: 1px solid
    ${(props) => (props.$hasError ? authBrandTokens.error : authBrandTokens.border)};
  font: inherit;
  color: ${authBrandTokens.ink};
  background: ${authBrandTokens.paper};
  outline: none;
  box-shadow: none;

  &:focus-visible {
    border-color: ${(props) =>
      props.$hasError ? authBrandTokens.error : authBrandTokens.ink};
    box-shadow: 0 0 0 3px
      ${(props) =>
        props.$hasError ? authBrandTokens.errorRing : authBrandTokens.focusRing};
  }
`;

export const SubmitButtonWrap = styled.div`
  width: 100%;
  margin-top: 0.25rem;
`;

export const SubmitButton = styled.button`
  box-sizing: border-box;
  display: block;
  width: 100%;
  height: 2.75rem;
  border: none;
  border-radius: 0.5rem;
  background: ${authBrandTokens.ink};
  color: ${authBrandTokens.paper};
  font: inherit;
  font-weight: 600;
  cursor: pointer;

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

export const InlineErrorRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  color: ${authBrandTokens.ink};
  font-size: 0.875rem;
  line-height: 1.4;
`;

export const ErrorIcon = styled.span`
  flex-shrink: 0;
  width: 1.125rem;
  height: 1.125rem;
  border-radius: 999px;
  background: ${authBrandTokens.error};
  color: ${authBrandTokens.paper};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
`;

export const SuccessCopy = styled.p`
  margin: 0;
  font-size: 1rem;
  line-height: 1.6;
  color: ${authBrandTokens.ink};

  a {
    color: ${authBrandTokens.ink};
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 2px;
  }
`;

export const ExtensionNote = styled.p`
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.5;
  color: ${authBrandTokens.muted};
`;

export const AuthFooterText = styled.p`
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.5;
  color: ${authBrandTokens.muted};
  text-align: center;
`;

export const AuthInlineLink = styled(Link)`
  color: ${authBrandTokens.ink};
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;

  &:focus-visible {
    outline: 2px solid ${authBrandTokens.ink};
    outline-offset: 2px;
    border-radius: 2px;
  }
`;