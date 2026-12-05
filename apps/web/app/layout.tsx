import type { ReactElement } from "react";

import { webFontVariableClassName } from "./_app/fonts/webFonts";
import { Providers } from "./_app/Providers";
import { webSiteMetadata } from "@/src/lib/web/design/webSiteMetadata";

export { webSiteMetadata as metadata };

const RootLayout = (props: LayoutProps<"/">): ReactElement => {
  const { children } = props;

  return (
    <html lang="en" className={webFontVariableClassName}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
};

export default RootLayout;