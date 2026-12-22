# hexawatch-verify

Recompute the hash of a [Hexawatch](https://hexawatch.xyz) report on your own machine, instead of trusting the number the site shows.

`verify.mjs` reads the file you name and prints a hash. It makes no network requests.

## Check a report

1. Open your report on Hexawatch and export it as JSON. Do not reformat the file: one changed byte gives a different hash.
2. Run:

```sh
npm ci
node verify.mjs report.json 0x<report hash shown on the site>
```

It prints `MATCH` and exits 0, or `NO MATCH` and exits 1.

## Check the domain commitment

A report is meant to go on chain with `keccak256(domain, salt)` instead of the domain name. The salt is random, 32 bytes, and returned only to the report's owner (`salt` in `GET /api/scans/<id>`).

```sh
node verify.mjs --target example.com 0x<salt>
```

Compare it with `targetCommit` in the same response. To prove to someone that a record is about your domain, give them the domain and the salt.

## Limits

- On-chain recording is **not live yet**. This tool checks hashes only; looking them up on chain comes after the [contract](https://github.com/Hexawatch/hexawatch-attestations) is deployed.
- A matching hash proves the file is unchanged. It does not prove the findings are correct.

## Run the tests

```sh
npm test
```
