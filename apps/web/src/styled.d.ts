import "styled-components";

import type { HoverateTheme } from "hoverate/shared/design/theme";

declare module "styled-components" {
  // Augments DefaultTheme — no extra fields beyond HoverateTheme.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- styled-components module merge
  export interface DefaultTheme extends HoverateTheme {}
}