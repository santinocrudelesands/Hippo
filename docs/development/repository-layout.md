# Repository Layout

The repository has three notable sections:

- `hippo/`: the top-level Node/TypeScript Streamable HTTP MCP server.
- `provider/graphiti/mcp_server/`: the tracked standalone Graphiti MCP provider; `graphiti/` is an ignored local upstream checkout.
- `mem0/`: ignored local checkout/reference material. It is not part of the committed Docker runtime.

Hippo does not import local code from `mem0/`. It talks to Mem0 over HTTP MCP using `MEM0_MCP_URL`, which defaults to `https://mcp.mem0.ai/mcp`.

## Repository Hygiene

The repo intentionally ignores:

- `mem0/`
- `.env` and other secret files
- `node_modules/`
- `dist/` and build outputs
- Python caches
- OS/editor noise

Only the standalone Graphiti MCP provider is committed under `provider/graphiti/mcp_server/`. The local `graphiti/` checkout is ignored and is not needed by a fresh clone.
