import { Suspense, type ReactElement } from "react";

import { SignInPage } from "@/app/_features/auth/SignInPage";

const SignInRoutePage = (): ReactElement => (
  <Suspense fallback={null}>
    <SignInPage />
  </Suspense>
);

export default SignInRoutePage;