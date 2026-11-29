import type { ReactElement } from "react";

import { spaceGrotesk } from "../_features/auth/fonts/authFonts";

const AuthLayout = (props: LayoutProps<"/auth">): ReactElement => {
  const { children } = props;

  return <div className={spaceGrotesk.className}>{children}</div>;
};

export default AuthLayout;