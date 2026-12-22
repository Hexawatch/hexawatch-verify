// The expected values were produced by the code that runs on hexawatch.xyz, not by verify.mjs.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { reportHash, targetCommit } from "../verify.mjs";

const HASH = "0x2d8eb33d69174e671471753dca265b0456905d8dd5fff3d642efb0e80b5d284b";
const TARGET = "0x545dbcef49e5234aa8571b315714eaac0f09e16c309bc70064fef2fa503de605";
const SALT = "0x" + "11".repeat(32);
const sample = fileURLToPath(new URL("sample-report.json", import.meta.url));
const script = fileURLToPath(new URL("../verify.mjs", import.meta.url));
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });

const bytes = readFileSync(sample);
assert.equal(reportHash(bytes), HASH);
assert.notEqual(reportHash(Buffer.concat([bytes, Buffer.from("\n")])), HASH, "one extra byte changes the hash");
assert.equal(targetCommit("example.com", SALT), TARGET);
assert.throws(() => targetCommit("example.com", "0x11"), /64 hex/);

assert.equal(run(sample, HASH).status, 0);
assert.equal(run(sample, "0x" + "00".repeat(32)).status, 1);
assert.equal(run("--target", "example.com", SALT).stdout.trim(), TARGET);
assert.equal(run().status, 2);
console.log("verify tests: ok");
