"use client";

import { useRouter } from "next/navigation";
import type { ReactElement } from "react";

import { useBrowserAuthToken } from "@/app/_app/hooks/useBrowserAuthToken";
import { browserAuthTokenStorage } from "@/src/lib/web/auth/storage/browserAuthTokenStorage";
import {
  MARKETING_NAV_COMPARE_HREF,
  MARKETING_NAV_DEFAULT_HOW_IT_WORKS_HREF,
  MARKETING_NAV_SIGN_IN_HREF,
  MARKETING_NAV_WATCHLIST_HREF,
} from "@/src/lib/web/marketing/marketingNavLinks";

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
  MarketingNavSignOutButton,
} from "./styles/marketingNavStyles";

interface MarketingNavProps {
  howItWorksHref?: string;
}

export const MarketingNav = (props: MarketingNavProps): ReactElement => {
  const { howItWorksHref = MARKETING_NAV_DEFAULT_HOW_IT_WORKS_HREF } = props;
  const router = useRouter();
  const authToken = useBrowserAuthToken();
  const signedIn = authToken !== null;

  const signOut = (): void => {
    browserAuthTokenStorage.clearToken();
    router.push("/");
  };

  return (
    <MarketingNavBar data-hoverate-marketing-nav="">
      <MarketingNavInner aria-label="Primary">
        <MarketingNavLockup href="/" data-hoverate-marketing-lockup="">
          <AuthChromeLockupIcon />
          Hoverate
        </MarketingNavLockup>
        <MarketingNavLinks>
          <MarketingNavItem>
            <MarketingNavAnchor
              href={howItWorksHref}
              data-hoverate-marketing-how-it-works=""
            >
              How it works
            </MarketingNavAnchor>
          </MarketingNavItem>
          <MarketingNavItem>
            <MarketingNavLink
              href={MARKETING_NAV_COMPARE_HREF}
              data-hoverate-marketing-compare=""
            >
              Compare
            </MarketingNavLink>
          </MarketingNavItem>
          <MarketingNavItem>
            <MarketingNavLink
              href={MARKETING_NAV_WATCHLIST_HREF}
              data-hoverate-marketing-watchlist=""
            >
              Watchlist
            </MarketingNavLink>
          </MarketingNavItem>
          <MarketingNavItem>
            {signedIn ? (
              <MarketingNavSignOutButton
                type="button"
                data-hoverate-marketing-sign-out=""
                onClick={signOut}
              >
                Sign out
              </MarketingNavSignOutButton>
            ) : (
              <MarketingNavCta
                href={MARKETING_NAV_SIGN_IN_HREF}
                data-hoverate-marketing-sign-in=""
              >
                Sign in
              </MarketingNavCta>
            )}
          </MarketingNavItem>
        </MarketingNavLinks>
      </MarketingNavInner>
    </MarketingNavBar>
  );
};