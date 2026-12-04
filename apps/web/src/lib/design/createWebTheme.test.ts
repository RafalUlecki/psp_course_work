import assert from "node:assert/strict";
import test from "node:test";

import { createWebTheme } from "./createWebTheme";
import { prophoverTheme } from "psp_course_work/shared/design/theme";

test("should prefix font stacks with next/font CSS variables when createWebTheme runs", () => {
  const theme = createWebTheme();

  assert.match(theme.fontSans, /^var\(--ph-font-sans\),/);
  assert.match(theme.fontDisplay, /^var\(--ph-font-display\),/);
  assert.match(theme.fontMono, /^var\(--ph-font-mono\),/);
});

test("should keep non-font theme fields aligned with prophoverTheme when createWebTheme runs", () => {
  const theme = createWebTheme();

  assert.equal(theme.primary, prophoverTheme.primary);
  assert.equal(theme.success, prophoverTheme.success);
  assert.equal(theme.cardWidth, prophoverTheme.cardWidth);
});