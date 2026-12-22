#!/usr/bin/env node
// Recomputes the hashes of a Hexawatch report on your own machine. Sends nothing anywhere.
//   node verify.mjs report.json                 prints the report hash
//   node verify.mjs report.json <reportHash>    exit 0 when it matches, 1 when it does not
//   node verify.mjs --target <domain> <salt>    prints the domain commitment
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { concat, isHex, keccak256, size, stringToBytes, toBytes } from "viem";

/** keccak256 of the exact bytes of the exported report. */
export const reportHash = (bytes) => keccak256(bytes);

/** keccak256(domain, salt): names the domain without revealing it. */
export function targetCommit(domain, salt) {
  if (!isHex(salt) || size(salt) !== 32) throw new Error("the salt is 0x followed by 64 hex characters");
  return keccak256(concat([stringToBytes(domain), toBytes(salt)]));
}

function main([a, b, c]) {
  if (a === "--target" && b && c) return console.log(targetCommit(b, c));
  if (!a || a.startsWith("--")) throw new Error("usage: verify.mjs report.json [reportHash] | --target <domain> <salt>");
  const hash = reportHash(readFileSync(a));
  console.log(hash);
  if (!b) return;
  const same = hash === b.toLowerCase();
  console.log(same ? "MATCH: this file is the report behind that hash" : "NO MATCH: the file or the hash is different");
  process.exitCode = same ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 2;
  }
}
