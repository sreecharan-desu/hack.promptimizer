/** In-process demo fleet. No outbound calls and no provider keys. */

export const DEMO_PROVIDER_ID = "demo";
export const DEMO_BASE_URL = "https://demo.promptimizer.invalid/v1";
export const DEMO_API_KEY = "demo-mode";
export const DEMO_LABEL = "Demo";

export const DEMO_MODELS: Array<Record<string, unknown>> = [
  {
    id: "demo-mini",
    object: "model",
    owned_by: "promptimizer-demo",
  },
  {
    id: "demo-standard",
    object: "model",
    owned_by: "promptimizer-demo",
  },
  {
    id: "demo-frontier",
    object: "model",
    owned_by: "promptimizer-demo",
  },
];

export function isDemoProvider(input: {
  provider?: string;
  base_url?: string;
  mode?: string;
}) {
  const provider = input.provider?.trim().toLowerCase();
  const mode = input.mode?.trim().toLowerCase();
  const base = input.base_url?.trim().replace(/\/$/, "").toLowerCase();
  return (
    provider === DEMO_PROVIDER_ID ||
    mode === DEMO_PROVIDER_ID ||
    base === DEMO_BASE_URL
  );
}

export function isDemoConnection(conn: {
  id?: string;
  base_url?: string;
  api_key?: string;
}) {
  return (
    conn.id === DEMO_PROVIDER_ID ||
    conn.base_url?.replace(/\/$/, "") === DEMO_BASE_URL ||
    conn.api_key === DEMO_API_KEY
  );
}

function lastUserText(
  messages: Array<{ role: string; content: string }>,
): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i]?.role === "user") return String(messages[i].content ?? "");
  }
  return messages.map((m) => m.content).join("\n");
}

export function demoAnswer(
  model: string,
  messages: Array<{ role: string; content: string }>,
): string {
  const prompt = lastUserText(messages).trim();
  const lower = prompt.toLowerCase();
  let body: string;
  if (/\b17\s*\*\s*24\b/.test(prompt) || /\b17\s*x\s*24\b/i.test(prompt)) {
    body = "408";
  } else if (lower.includes("capital of france")) {
    body = "Paris.";
  } else if (lower.includes("rate limiter")) {
    body =
      "A practical design uses a shared counter store, regional admission control, and explicit failure modes for cache loss, clock skew, and hot keys.";
  } else if (!prompt) {
    body = "Send a prompt to see a demo completion.";
  } else {
    body = `Demo answer for: ${prompt.slice(0, 280)}`;
  }
  return [
    body,
    "",
    `This reply came from the Promptimizer demo fleet (${model}). It does not call a hosted model. Connect a provider key to route live traffic.`,
  ].join("\n");
}

export function demoCompletion(
  model: string,
  messages: Array<{ role: string; content: string }>,
) {
  const content = demoAnswer(model, messages);
  const promptTokens = Math.max(
    8,
    Math.ceil(lastUserText(messages).length / 4),
  );
  const completionTokens = Math.max(8, Math.ceil(content.length / 4));
  return {
    id: `chatcmpl-demo-${Date.now()}`,
    object: "chat.completion",
    created: Math.floor(Date.now() / 1000),
    model,
    choices: [
      {
        index: 0,
        message: { role: "assistant", content },
        finish_reason: "stop",
      },
    ],
    usage: {
      prompt_tokens: promptTokens,
      completion_tokens: completionTokens,
      total_tokens: promptTokens + completionTokens,
    },
  };
}

export async function* demoStream(
  model: string,
  messages: Array<{ role: string; content: string }>,
) {
  const completion = demoCompletion(model, messages);
  const text = String(completion.choices[0]?.message.content ?? "");
  const parts = text.split(/(\s+)/).filter(Boolean);
  let full = "";
  for (const part of parts) {
    full += part;
    yield part;
  }
  return {
    text: full,
    usage: completion.usage,
    finish_reason: "stop",
  };
}
