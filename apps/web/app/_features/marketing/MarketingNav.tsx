"use client";

import type { ReactElement } from "react";

import {
  MARKETING_NAV_COMPARE_HREF,
  MARKETING_NAV_DEFAULT_HOW_IT_WORKS_HREF,
  MARKETING_NAV_SIGN_IN_HREF,
  MARKETING_NAV_WATCHLIST_HREF,
} from "@/src/lib/marketingWeb/marketingNavLinks";

import { AuthChromeLockupIcon } from "../auth/components/AuthChromeLockupIcon";
import {
  MarketingNavAnchor,
  MarketingNavBar,
  MarketingNavCta,
  MarketingNavInner,
  MarketingNavItem,
  MarketingNavLink,
  MarketingNavLinks,
  MarketingNavLockup,
} from "./styles/marketingNavStyles";

interface MarketingNavProps {
  howItWorksHref?: string;
}

export const MarketingNav = (props: MarketingNavProps): ReactElement => {
  const { howItWorksHref = MARKETING_NAV_DEFAULT_HOW_IT_WORKS_HREF } = props;

  return (
    <MarketingNavBar data-prophover-marketing-nav="">
      <MarketingNavInner aria-label="Primary">
        <MarketingNavLockup href="/" data-prophover-marketing-lockup="">
          <AuthChromeLockupIcon />
          PropHover
        </MarketingNavLockup>
        <MarketingNavLinks>
          <MarketingNavItem>
            <MarketingNavAnchor
              href={howItWorksHref}
              data-prophover-marketing-how-it-works=""
            >
              How it works
            </MarketingNavAnchor>
          </MarketingNavItem>
          <MarketingNavItem>
            <MarketingNavLink
              href={MARKETING_NAV_COMPARE_HREF}
              data-prophover-marketing-compare=""
            >
              Compare
            </MarketingNavLink>
          </MarketingNavItem>
          <MarketingNavItem>
            <MarketingNavLink
              href={MARKETING_NAV_WATCHLIST_HREF}
              data-prophover-marketing-watchlist=""
            >
              Watchlist
            </MarketingNavLink>
          </MarketingNavItem>
          <MarketingNavItem>
            <MarketingNavCta
              href={MARKETING_NAV_SIGN_IN_HREF}
              data-prophover-marketing-sign-in=""
            >
              Sign in
            </MarketingNavCta>
          </MarketingNavItem>
        </MarketingNavLinks>
      </MarketingNavInner>
    </MarketingNavBar>
  );
};