#!/usr/bin/env node
/**
 * Local OpenAI-compatible fake provider for development.
 * Listens on 127.0.0.1 only. No API keys or hosted gateways.
 *
 *   node scripts/fake-provider.mjs
 *   FAKE_PROVIDER_PORT=8787 node scripts/fake-provider.mjs
 */
import { createServer } from "node:http";

const host = "127.0.0.1";
const port = Number(process.env.FAKE_PROVIDER_PORT || 8787);

function json(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json",
    "content-length": Buffer.byteLength(payload),
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${host}:${port}`);
  if (
    req.method === "GET" &&
    (url.pathname === "/health" || url.pathname === "/v1/health")
  ) {
    json(res, 200, { ok: true });
    return;
  }
  if (req.method === "GET" && url.pathname === "/v1/models") {
    json(res, 200, {
      object: "list",
      data: [
        { id: "fake-mini", object: "model", owned_by: "fake" },
        { id: "fake-large", object: "model", owned_by: "fake" },
      ],
    });
    return;
  }
  if (req.method === "POST" && url.pathname === "/v1/chat/completions") {
    let body = {};
    try {
      body = JSON.parse((await readBody(req)) || "{}");
    } catch {
      json(res, 400, { error: { message: "JSON body required" } });
      return;
    }
    const model = typeof body.model === "string" ? body.model : "fake-mini";
    json(res, 200, {
      id: "chatcmpl-fake",
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model,
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content: "Hello from the local fake provider.",
          },
          finish_reason: "stop",
        },
      ],
      usage: { prompt_tokens: 8, completion_tokens: 8, total_tokens: 16 },
    });
    return;
  }
  json(res, 404, {
    error: { message: `No route for ${req.method} ${url.pathname}` },
  });
});

server.listen(port, host, () => {
  console.log(`fake provider listening on http://${host}:${port}/v1`);
});
