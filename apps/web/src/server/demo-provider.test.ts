import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  demoAnswer,
  demoCompletion,
  isDemoConnection,
  isDemoProvider,
} from "./demo-provider";

describe("demo provider", () => {
  it("recognizes demo connect payloads without a key", () => {
    assert.equal(isDemoProvider({ provider: "demo" }), true);
    assert.equal(isDemoProvider({ mode: "demo" }), true);
    assert.equal(isDemoProvider({ provider: "openai" }), false);
  });

  it("answers the sample arithmetic prompt locally", () => {
    const text = demoAnswer("demo-mini", [
      { role: "user", content: "What is 17 * 24?" },
    ]);
    assert.match(text, /^408/);
    assert.match(text, /demo fleet/i);
    const completion = demoCompletion("demo-mini", [
      { role: "user", content: "What is 17 * 24?" },
    ]);
    assert.equal(completion.choices[0]?.message.content, text);
  });

  it("treats the demo connection as local", () => {
    assert.equal(isDemoConnection({ id: "demo" }), true);
    assert.equal(isDemoConnection({ id: "openai" }), false);
  });
});
