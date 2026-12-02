import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { vilniusCalendarDate } from "./vilniusCalendarDate";

describe("vilniusCalendarDate", () => {
  it("should use the next Vilnius calendar day when UTC is just before midnight Vilnius in winter", () => {
    const instant = new Date("2026-01-15T22:30:00.000Z");

    assert.equal(vilniusCalendarDate(instant), "2026-01-16");
  });
});