import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { assertPublicProviderUrl, canonicalProviderUrl } from "./provider-url";
import { createByokSession, getSession } from "./engine";

const realFetch = globalThis.fetch;
const env = process.env as Record<string, string | undefined>;
const originalNodeEnv = env.NODE_ENV;

afterEach(() => {
  globalThis.fetch = realFetch;
  if (originalNodeEnv === undefined) delete env.NODE_ENV;
  else env.NODE_ENV = originalNodeEnv;
});

describe("assertPublicProviderUrl", () => {
  it("lowercases only the scheme and host and keeps a case-sensitive path", async () => {
    const normalized = await assertPublicProviderUrl(
      "HTTPS://API.Example.COM/OpenAI/v1/ChatCompletions?Route=KeepCase",
    );
    assert.equal(
      normalized,
      "https://api.example.com/OpenAI/v1/ChatCompletions?Route=KeepCase",
    );
  });

  it("still allows a public https provider URL", async () => {
    assert.equal(
      await assertPublicProviderUrl("https://api.openai.com/v1"),
      "https://api.openai.com/v1",
    );
  });

  it("still blocks private, metadata, and non-https provider URLs", async () => {
    env.NODE_ENV = "production";
    await assert.rejects(
      () => assertPublicProviderUrl("http://api.openai.com/v1"),
      /https/,
    );
    await assert.rejects(
      () => assertPublicProviderUrl("https://localhost/v1"),
      /public https host/,
    );
    await assert.rejects(
      () => assertPublicProviderUrl("https://127.0.0.1/v1"),
      /public https host/,
    );
    await assert.rejects(
      () => assertPublicProviderUrl("https://10.0.0.5/v1"),
      /public https host/,
    );
    await assert.rejects(
      () => assertPublicProviderUrl("https://metadata.google.internal/"),
      /public https host/,
    );
  });

  it("connects to a fake provider using the original mixed-case path", async () => {
    const seen: string[] = [];
    (globalThis as any).fetch = async (url: unknown) => {
      seen.push(String(url));
      return new Response(
        JSON.stringify({ object: "list", data: [{ id: "fake-mini" }] }),
        {
          status: 200,
          headers: { "content-type": "application/json" },
        },
      );
    };
    const sid = `sess_path_${Date.now()}`;
    await createByokSession(
      { base_url: "https://Fake.Provider.Test/OpenAI/v1", api_key: "k" },
      sid,
    );
    assert.deepEqual(seen, ["https://fake.provider.test/OpenAI/v1/models"]);
  });

  it("keeps path-case-distinct provider URLs as separate connections", async () => {
    (globalThis as any).fetch = async () =>
      new Response(
        JSON.stringify({ object: "list", data: [{ id: "fake-mini" }] }),
        {
          status: 200,
          headers: { "content-type": "application/json" },
        },
      );
    const sid = `sess_case_${Date.now()}`;
    await createByokSession(
      {
        base_url:
          "HTTPS://Fake.Provider.Test/OpenAI/v1?Route=KeepCase#FragKeep",
        api_key: "k1",
      },
      sid,
    );
    await createByokSession(
      {
        base_url:
          "https://fake.provider.test/openai/v1?Route=KeepCase#FragKeep",
        api_key: "k2",
      },
      sid,
    );
    const stored = await getSession(sid);
    const urls = (stored?.connections ?? []).map((c) => c.base_url).sort();
    assert.deepEqual(urls, [
      "https://fake.provider.test/OpenAI/v1?Route=KeepCase#FragKeep",
      "https://fake.provider.test/openai/v1?Route=KeepCase#FragKeep",
    ]);
    assert.equal(
      canonicalProviderUrl(
        "HTTPS://Fake.Provider.Test/OpenAI/v1?Route=KeepCase#FragKeep",
      ),
      "https://fake.provider.test/OpenAI/v1?Route=KeepCase#FragKeep",
    );
    assert.notEqual(
      canonicalProviderUrl("https://fake.provider.test/OpenAI/v1"),
      canonicalProviderUrl("https://fake.provider.test/openai/v1"),
    );
  });
});
