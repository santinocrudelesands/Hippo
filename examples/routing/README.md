# Two memories, one MCP server

A user prefers concise answers. The fictional Paper Kite project runs TypeScript checks from `hippo/`. The same `remember` tool handles both inputs, without asking the caller to choose a backend.

## Run the fixture

From the Git root, with Node.js 20+ and npm:

```sh
npm --prefix hippo ci
npm --prefix hippo run build
node examples/routing/demo.mjs
```

The install needs access to the npm registry or a populated local cache. The demo itself needs no network, Docker, accounts, API keys, or `.env` file. It has no provider costs. Each run starts with empty in-memory stores and discards them on exit. See the [captured output](transcript.txt).

## What the output shows

1. `classify_memory` previews both routes. Neither preview creates a record.
2. `remember` writes the global preference to Mem0 and the project procedure to Graphiti. Each call returns a write reference.
3. `recall` asks how to check types before a parser change in `paper-kite`. The brief cites a Graphiti **fact** derived from the written **episode**. The fact and episode have different IDs. Running the same query for an unrelated project returns no sources.

The script exits nonzero if a check fails. It checks backend selection, write counts and references, the useful command in the brief, source attribution, and the empty result for the unrelated project.

## What is real?

The [client](demo.mjs) makes SDK `callTool` requests to Hippo’s actual registered MCP handlers over an in-memory MCP transport. Hippo validates the inputs, applies policy, and assembles the recall response. The [fixtures](fixtures.mjs) supply fixed classifier decisions for the two examples and emulate backend writes and reads. This checks the routing contract, not live classifier accuracy, HTTP connectivity, persistence, or real backend isolation. The inputs adapt the [preference](../../docs/examples/remember-user-preference.md) and [project procedure](../../docs/examples/remember-project-fact.md) examples.
