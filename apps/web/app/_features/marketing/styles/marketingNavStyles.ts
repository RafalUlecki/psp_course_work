"use client";

import Link from "next/link";
import styled from "styled-components";

import { designTokens } from "psp_course_work/shared/design/tokens";

const NAV_HEIGHT_PX = 56;

export const MarketingNavBar = styled.header`
  height: ${NAV_HEIGHT_PX}px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 20px;
  border-bottom: 1px solid ${(props) => props.theme.border};
  background: ${(props) => props.theme.background};
`;

export const MarketingNavInner = styled.nav`
  width: 100%;
  max-width: 1080px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  font-family: ${(props) => props.theme.fontSans};
`;

export const MarketingNavLockup = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: ${(props) => props.theme.fontDisplay};
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: ${(props) => props.theme.foreground};
  text-decoration: none;
  border-radius: ${(props) => props.theme.radius};

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.primary};
    outline-offset: 3px;
  }
`;

export const MarketingNavLinks = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 4px 20px;
`;

export const MarketingNavItem = styled.li`
  margin: 0;
`;

const navLinkStyles = `
  font-size: 0.9375rem;
  font-weight: 500;
  color: ${designTokens.colors.mutedForeground};
  text-decoration: none;
  border-radius: ${designTokens.radius.card};
  padding: 4px 2px;

  &:hover {
    color: ${designTokens.colors.foreground};
  }

  &:focus-visible {
    outline: 2px solid ${designTokens.colors.primary};
    outline-offset: 3px;
  }
`;

export const MarketingNavLink = styled(Link)`
  ${navLinkStyles}
`;

export const MarketingNavAnchor = styled.a`
  ${navLinkStyles}
`;

export const MarketingNavCta = styled(Link)`
  font-size: 0.9375rem;
  font-weight: 600;
  color: ${(props) => props.theme.paper};
  background: ${(props) => props.theme.primary};
  text-decoration: none;
  padding: 8px 14px;
  border-radius: ${(props) => props.theme.radius};
  white-space: nowrap;

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.primary};
    outline-offset: 3px;
  }
`;

export const MarketingNavSignOutButton = styled.button`
  font-family: inherit;
  font-size: 0.9375rem;
  font-weight: 600;
  color: ${(props) => props.theme.foreground};
  background: transparent;
  border: 1px solid ${(props) => props.theme.border};
  text-decoration: none;
  padding: 8px 14px;
  border-radius: ${(props) => props.theme.radius};
  white-space: nowrap;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${(props) => props.theme.primary};
    outline-offset: 3px;
  }
`;