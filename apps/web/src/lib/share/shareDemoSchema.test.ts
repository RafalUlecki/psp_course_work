import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  parseGameHitsPattern,
  shareDemoFormSchema,
  shareDemoFormValuesToModel,
} from "./shareDemoSchema";

describe("shareDemoFormSchema", () => {
  it("should reject hit strip length when it does not match n", () => {
    const result = shareDemoFormSchema.safeParse({
      playerName: "Test Player",
      stat: "PTS",
      line: 20,
      hits: 3,
      n: 5,
      gameHitsPattern: "101",
    });

    assert.equal(result.success, false);
  });

  it("should map form values to share model when schema passes", () => {
    const values = {
      playerName: "Test Player",
      stat: "pts",
      line: 19.5,
      hits: 2,
      n: 3,
      gameHitsPattern: "101",
    };
    const parsed = shareDemoFormSchema.parse(values);
    const model = shareDemoFormValuesToModel(parsed);

    assert.equal(model.stat, "PTS");
    assert.deepEqual(model.gameHits, parseGameHitsPattern("101"));
    assert.equal(model.hitRate, 2 / 3);
  });
});