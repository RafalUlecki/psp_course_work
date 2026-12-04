import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildShareUrlStub } from "./buildShareUrlStub";
import type { ShareCardModel } from "./types/shareCardModel";

const model: ShareCardModel = {
  playerName: "LeBron James",
  stat: "PTS",
  line: 24.5,
  hitRate: 0.7,
  hits: 7,
  n: 10,
  gameHits: [],
};

describe("buildShareUrlStub", () => {
  it("should build a share route query stub when origin is provided", () => {
    const url = buildShareUrlStub({
      origin: "https://example.test",
      model,
    });

    assert.equal(
      url,
      "https://example.test/share?player=LeBron+James&stat=PTS&line=24.5&n=10&hits=7&hitRate=0.7",
    );
  });
});