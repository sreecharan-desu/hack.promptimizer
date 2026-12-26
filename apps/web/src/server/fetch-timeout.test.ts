import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { fetchWithTimeout } from "./fetch-timeout";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const encoder = new TextEncoder();
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Fake upstream: headers arrive at once, then one chunk every `gapMs`. */
function respondWith(
  chunks: string[],
  { gapMs, close, type }: { gapMs: number; close: boolean; type: string },
) {
  globalThis.fetch = (async () =>
    new Response(
      new ReadableStream({
        async start(stream) {
          for (const chunk of chunks) {
            await wait(gapMs);
            stream.enqueue(encoder.encode(chunk));
          }
          if (close) stream.close();
        },
      }),
      { headers: { "content-type": type } },
    )) as typeof fetch;
}

describe("fetchWithTimeout", () => {
  it("returns a complete body", async () => {
    respondWith(['{"ok":', "true}"], {
      gapMs: 5,
      close: true,
      type: "application/json",
    });
    const response = await fetchWithTimeout("https://example.test", {}, 500);
    assert.deepEqual(await response.json(), { ok: true });
  });

  it("times out when the body stalls after the headers", async () => {
    respondWith(['{"ok":'], {
      gapMs: 5,
      close: false,
      type: "application/json",
    });
    const response = await fetchWithTimeout("https://example.test", {}, 50);
    await assert.rejects(() => response.text(), {
      message: "Upstream timed out after 50ms",
      status: 504,
    });
  });

  it("lets an active event stream outlive the timeout", async () => {
    const chunks = Array.from({ length: 6 }, (_, i) => `data: ${i}\n\n`);
    respondWith(chunks, {
      gapMs: 30,
      close: true,
      type: "text/event-stream",
    });
    const response = await fetchWithTimeout("https://example.test", {}, 100);
    assert.equal(await response.text(), chunks.join(""));
  });

  it("times out a silent event stream", async () => {
    respondWith(["data: 1\n\n"], {
      gapMs: 5,
      close: false,
      type: "text/event-stream",
    });
    const response = await fetchWithTimeout("https://example.test", {}, 50);
    await assert.rejects(() => response.text(), { status: 504 });
  });
});
