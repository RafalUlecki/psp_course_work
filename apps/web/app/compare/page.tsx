import { Suspense, type ReactElement } from "react";

import { ComparePage } from "../_features/compare/ComparePage";

const CompareRoutePage = (): ReactElement => (
  <Suspense fallback={null}>
    <ComparePage />
  </Suspense>
);

export default CompareRoutePage;