import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { NextRequest } from "next/server";
import { POST } from "../app/api/v1/[...path]/route";
import { createByokSession } from "./engine";

const realFetch = globalThis.fetch;
const originalQualityGuard = process.env.QUALITY_GUARD;

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

afterEach(() => {
  globalThis.fetch = realFetch;
  if (originalQualityGuard === undefined) delete process.env.QUALITY_GUARD;
  else process.env.QUALITY_GUARD = originalQualityGuard;
});

async function connectFakeProvider() {
  process.env.QUALITY_GUARD = "false";
  const chats: Array<{ url: string; body: string }> = [];
  (globalThis as any).fetch = async (
    url: unknown,
    init?: { body?: string },
  ) => {
    const target = String(url);
    if (target.endsWith("/models")) {
      return jsonResponse({ object: "list", data: [{ id: "fake-mini" }] });
    }
    chats.push({ url: target, body: String(init?.body ?? "") });
    return jsonResponse({
      id: "cmpl-test",
      object: "chat.completion",
      created: 1,
      model: "fake-mini",
      choices: [
        {
          index: 0,
          message: { role: "assistant", content: "ok from fake provider" },
          finish_reason: "stop",
        },
      ],
      usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
    });
  };
  const sid = `sess_chat_${Date.now()}_${Math.random().toString(16).slice(2)}`;
  await createByokSession(
    { base_url: "https://fake.provider.test/v1", api_key: "k" },
    sid,
  );
  return { sid, chats };
}

async function postChat(sid: string, body: string) {
  const request = new NextRequest("http://localhost/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-promptimizer-session": sid,
    },
    body,
  });
  return POST(request, {
    params: Promise.resolve({ path: ["chat", "completions"] }),
  });
}

describe("chat completions gateway", () => {
  it("rejects empty messages with 400 and does not call the provider", async () => {
    const { sid, chats } = await connectFakeProvider();
    const response = await postChat(sid, JSON.stringify({ messages: [] }));
    assert.equal(response.status, 400);
    assert.equal(chats.length, 0);
    const payload = await response.json();
    assert.match(String(payload.detail), /messages/i);
  });

  it("rejects missing messages with 400 and does not call the provider", async () => {
    const { sid, chats } = await connectFakeProvider();
    const response = await postChat(sid, JSON.stringify({ model: "auto" }));
    assert.equal(response.status, 400);
    assert.equal(chats.length, 0);
  });

  it("keeps malformed JSON as 400 and does not call the provider", async () => {
    const { sid, chats } = await connectFakeProvider();
    const response = await postChat(sid, "{not json");
    assert.equal(response.status, 400);
    assert.equal(chats.length, 0);
    const payload = await response.json();
    assert.match(String(payload.detail), /JSON/i);
  });
});
