import type { ReactElement } from "react";

const AuthLayout = (props: LayoutProps<"/auth">): ReactElement => {
  const { children } = props;

  return <>{children}</>;
};

export default AuthLayout;