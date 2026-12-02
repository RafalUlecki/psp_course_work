import "styled-components";

import type { ProphoverTheme } from "psp_course_work/shared/design/theme";

declare module "styled-components" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- styled-components module merge
  export interface DefaultTheme extends ProphoverTheme {}
}