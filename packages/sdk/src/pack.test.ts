import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("npm pack exports the dist files that are actually packed", () => {
  const dest = mkdtempSync(join(tmpdir(), "promptimizer-pack-"));
  try {
    const packed = JSON.parse(
      execFileSync("npm", ["pack", "--json", "--pack-destination", dest], {
        cwd: root,
        encoding: "utf8",
      }),
    ) as Array<{ filename: string; files: Array<{ path: string }> }>;
    const tarball = join(dest, packed[0].filename);
    const listing = execFileSync("tar", ["-tzf", tarball], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean);
    const manifest = JSON.parse(
      execFileSync("tar", ["-xOf", tarball, "package/package.json"], {
        encoding: "utf8",
      }),
    );

    assert.ok(listing.includes("package/dist/index.js"));
    assert.ok(listing.includes("package/dist/index.cjs"));
    assert.ok(listing.includes("package/dist/providers.js"));
    assert.ok(!listing.some((entry) => entry.startsWith("package/src/")));

    const exported = [
      manifest.main,
      manifest.module,
      manifest.types,
      manifest.exports["."].import,
      manifest.exports["."].require,
      manifest.exports["."].types,
      manifest.exports["./providers"].import,
      manifest.exports["./providers"].require,
      manifest.exports["./providers"].types,
    ];
    for (const target of exported) {
      assert.match(String(target), /^\.\/dist\//);
      const packedPath = `package/${String(target).replace(/^\.\//, "")}`;
      assert.ok(
        listing.includes(packedPath),
        `${target} is missing from the tarball`,
      );
    }
    assert.equal(manifest.exports["."].import.includes("/src/"), false);
    assert.equal(
      readFileSync(join(root, "package.json"), "utf8").includes(
        "./src/index.ts",
      ),
      false,
    );
  } finally {
    rmSync(dest, { recursive: true, force: true });
  }
});
