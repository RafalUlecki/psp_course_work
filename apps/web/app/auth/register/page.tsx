import { Suspense, type ReactElement } from "react";

import { RegisterPage } from "@/app/_features/auth/RegisterPage";

const RegisterRoutePage = (): ReactElement => (
  <Suspense fallback={null}>
    <RegisterPage />
  </Suspense>
);

export default RegisterRoutePage;