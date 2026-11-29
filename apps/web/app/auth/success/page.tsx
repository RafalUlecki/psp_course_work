import { Suspense, type ReactElement } from "react";

import { AuthSuccessPage } from "@/app/_features/auth/AuthSuccessPage";

const AuthSuccessRoutePage = (): ReactElement => (
  <Suspense fallback={null}>
    <AuthSuccessPage />
  </Suspense>
);

export default AuthSuccessRoutePage;