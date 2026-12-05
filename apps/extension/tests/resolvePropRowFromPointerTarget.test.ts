import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { JSDOM } from "jsdom";

import { loadPlayerNameMap } from "../src/lib/genericProp/playerNameMap";
import { resolvePropRowFromPointerTarget } from "../src/lib/genericProp/resolvePropRowFromPointerTarget";

const playersByNormalizedName = loadPlayerNameMap();

describe("resolvePropRowFromPointerTarget", () => {
  it("should resolve the prop row when the pointer is on a nested odds cell", () => {
    const dom = new JSDOM(`<!DOCTYPE html><html><body>
      <section>
        <header><div>Žaidėjo pelnyti taškai</div></header>
        <div id="row">
          <span>Luka Doncic </span>
          <div id="over">Daugiau 30.5</div>
        </div>
      </section>
    </body></html>`);
    const { document, Element, HTMLElement } = dom.window;
    globalThis.document = document;
    globalThis.Element = Element;
    globalThis.HTMLElement = HTMLElement;
    const over = document.getElementById("over");

    assert.ok(over !== null);
    assert.equal(
      resolvePropRowFromPointerTarget({
        target: over,
        playersByNormalizedName,
      })?.id,
      "row",
    );
  });
});