# Quickstart

## Try the router without accounts

Use Node.js 22 and npm. Start at the Git repository root:

```bash
cd hippo
npm ci
npm run build
cd ..
node examples/routing/demo.mjs
```

You should see a preference routed to Mem0 and a project procedure routed to Graphiti. The last `source:` line identifies the fact used for recall. The [fixture demo](../examples/routing/demo.mjs) uses real MCP tool calls with an in-memory connection. It does not start an HTTP server or contact either provider. Compare your result with the [captured output](media/routing.txt).

## Live services

Use this path only to connect a real client. Live setup needs a hosted Mem0 key, a compatible Graphiti service with Neo4j, and model endpoints for classification and Graphiti extraction. Configure disposable scopes and use synthetic memories first. Hosted services may charge for requests. Review [what data leaves your machine](operations/security-and-privacy.md) before you enable them.

1. Choose the [Docker Compose guide](guides/docker-compose.md) or the [native development guide](guides/native-development.md). Compose reads the root `.env`; native Hippo reads `hippo/.env` when started in the app directory. Do not commit either file.
2. [Connect OpenCode](guides/opencode-setup.md) to `http://localhost:8766/mcp`. Check readiness with the MCP `health` tool. The HTTP `/health` endpoints on ports 8766 (Hippo) and 8000 (Graphiti) only check liveness.
3. [Store and recall your first memory](guides/first-memory.md), then [verify the backend result](guides/verify-storage.md).

For failed connections, see [troubleshooting](guides/troubleshooting.md). For tool inputs and outputs, see the [MCP tool reference](reference/mcp-tools.md).
