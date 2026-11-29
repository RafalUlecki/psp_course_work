"use client";

import type { ReactElement, ReactNode } from "react";

import { AuthChromeLockupIcon } from "./AuthChromeLockupIcon";
import {
  AuthColumn,
  AuthMain,
  AuthNav,
  AuthNavLockup,
  AuthPageShell,
} from "../styles/authLayoutStyles";

interface AuthPageFrameProps {
  children: ReactNode;
}

export const AuthPageFrame = (props: AuthPageFrameProps): ReactElement => {
  const { children } = props;

  return (
    <AuthPageShell>
      <AuthNav>
        <AuthNavLockup>
          <AuthChromeLockupIcon />
          PropHover
        </AuthNavLockup>
      </AuthNav>
      <AuthMain>
        <AuthColumn>{children}</AuthColumn>
      </AuthMain>
    </AuthPageShell>
  );
};