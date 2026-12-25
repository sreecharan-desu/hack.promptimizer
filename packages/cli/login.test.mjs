import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = join(
  dirname(fileURLToPath(import.meta.url)),
  "bin/promptimizer.mjs",
);

function listen(server) {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve(server.address()));
  });
}

function runLogin(env) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [cli, "login", "--key", "pmz_live_test"],
      {
        env,
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, stdout, stderr }));
  });
}

test("login keeps an explicit local gateway local when no URL flag is passed", async () => {
  const hits = [];
  const server = createServer((req, res) => {
    hits.push({ method: req.method, url: req.url, host: req.headers.host });
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
  });
  const address = await listen(server);
  const home = mkdtempSync(join(tmpdir(), "promptimizer-cli-"));
  const localGateway = `http://127.0.0.1:${address.port}/api`;
  try {
    const result = await runLogin({
      ...process.env,
      HOME: home,
      PROMPTIMIZER_URL: localGateway,
      PROMPTIMIZER_API_KEY: "",
    });
    assert.equal(result.code, 0, result.stderr || result.stdout);
    assert.equal(hits.length, 1);
    assert.equal(hits[0].url, "/api/v1/session");
    assert.match(String(hits[0].host), /^127\.0\.0\.1:/);
    assert.doesNotMatch(result.stdout, /promptimizer\.site/);
    const saved = JSON.parse(
      readFileSync(join(home, ".promptimizer", "config.json"), "utf8"),
    );
    assert.equal(saved.gatewayURL, localGateway);
  } finally {
    server.close();
    rmSync(home, { recursive: true, force: true });
  }
});
