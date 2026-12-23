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

A report goes on chain with `keccak256(domain, salt)` instead of the domain name. The salt is random, 32 bytes, and returned only to the report's owner (`salt` in `GET /api/scans/<id>`).

```sh
node verify.mjs --target example.com 0x<salt>
```

Compare it with `targetCommit` in the same response. To prove to someone that a record is about your domain, give them the domain and the salt.

## Look the hash up on chain

Reports go on chain only when their owner chooses to record them. The [contract](https://github.com/Hexawatch/hexawatch-attestations) is `0x626F9B7e95065432818e3076d5f734AB9D210480` on Robinhood Chain (chain ID 4663). Read it through a public RPC, without going through Hexawatch:

```sh
node --input-type=module -e '
import { createPublicClient, http, parseAbi } from "viem";
const chain = createPublicClient({ transport: http("https://rpc.mainnet.chain.robinhood.com") });
console.log(await chain.readContract({
  address: "0x626F9B7e95065432818e3076d5f734AB9D210480",
  abi: parseAbi(["function getScan(bytes32) view returns ((bytes32 targetCommit, uint8 maxSeverity, uint16 findingCount, uint64 timestamp))"]),
  functionName: "getScan",
  args: [process.argv[1]],
}));' 0x8d92ec37ef9235170bdd605382d9240b975237b204c2ec9682b5df593dc6d591
```

That hash is the first recorded report, a scan of hexawatch.xyz. Replace it with yours. A `timestamp` of `0n` means nothing is recorded under that hash.

## Limits

- `verify.mjs` checks hashes only and stays offline. The lookup above is the only step that uses the network.
- A matching hash proves the file is unchanged. It does not prove the findings are correct.

## Run the tests

```sh
npm test
```
