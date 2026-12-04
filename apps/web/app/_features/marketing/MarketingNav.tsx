"use client";

import type { ReactElement } from "react";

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
  const { howItWorksHref = "/#how-it-works" } = props;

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
            <MarketingNavLink href="/compare" data-prophover-marketing-compare="">
              Compare
            </MarketingNavLink>
          </MarketingNavItem>
          <MarketingNavItem>
            <MarketingNavCta href="/auth/sign-in" data-prophover-marketing-sign-in="">
              Sign in
            </MarketingNavCta>
          </MarketingNavItem>
        </MarketingNavLinks>
      </MarketingNavInner>
    </MarketingNavBar>
  );
};