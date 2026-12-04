import assert from "node:assert/strict";
import test from "node:test";

import { webSiteMetadata } from "./webSiteMetadata";

test('should use PropHover as the default title when webSiteMetadata is defined', () => {
  const serialized = JSON.stringify(webSiteMetadata.title);

  assert.match(serialized, /PropHover/);
});

test("should reference svg and ico tab icons when webSiteMetadata is defined", () => {
  const serialized = JSON.stringify(webSiteMetadata.icons);

  assert.match(serialized, /\/icon\.svg/);
  assert.match(serialized, /\/favicon\.ico/);
  assert.match(serialized, /\/apple-icon\.png/);
});