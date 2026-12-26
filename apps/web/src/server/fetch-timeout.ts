/**
 * Abortable fetch with a hard timeout (default 55s — under typical gateway limits).
 *
 * The timer covers the response body too, not just the headers. A buffered
 * response must finish within the timeout; an event stream may run longer but
 * must not stay silent for longer than the timeout.
 */
export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = Number(process.env.PROVIDER_TIMEOUT_MS ?? 55_000),
): Promise<Response> {
  const ms = Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : 55_000;
  const controller = new AbortController();
  let timedOut = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const arm = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, ms);
  };
  const disarm = () => clearTimeout(timer);
  const timeoutError = () =>
    Object.assign(new Error(`Upstream timed out after ${ms}ms`), {
      status: 504,
      provider_error: true,
    });

  const parent = init.signal;
  if (parent) {
    if (parent.aborted) controller.abort();
    else
      parent.addEventListener("abort", () => controller.abort(), {
        once: true,
      });
  }

  arm();
  let response: Response;
  try {
    response = await fetch(input, { ...init, signal: controller.signal });
  } catch (err) {
    disarm();
    if (err instanceof Error && err.name === "AbortError") throw timeoutError();
    throw err;
  }
  if (!response.body) {
    disarm();
    return response;
  }

  const streaming = (response.headers.get("content-type") ?? "")
    .toLowerCase()
    .includes("text/event-stream");
  const reader = response.body.getReader();
  const aborted = new Promise<never>((_, reject) => {
    const fail = () =>
      reject(timedOut ? timeoutError() : controller.signal.reason);
    if (controller.signal.aborted) fail();
    else controller.signal.addEventListener("abort", fail, { once: true });
  });
  aborted.catch(() => {});

  const body = new ReadableStream<Uint8Array>({
    async pull(stream) {
      try {
        const { done, value } = await Promise.race([reader.read(), aborted]);
        if (done) {
          disarm();
          stream.close();
          return;
        }
        if (streaming) arm();
        stream.enqueue(value);
      } catch (err) {
        disarm();
        reader.cancel(err).catch(() => {});
        stream.error(timedOut ? timeoutError() : err);
      }
    },
    cancel(reason) {
      disarm();
      return reader.cancel(reason);
    },
  });

  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}
