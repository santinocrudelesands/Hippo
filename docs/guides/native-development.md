# Native Development

There are two supported runtime modes, and they read different env files:

- Native development: `hippo/.env` is read by Hippo, and `provider/graphiti/mcp_server/.env` is read by Graphiti MCP when that server is started from its directory.
- Repo-root Docker Compose: root `.env` is read by `docker compose` and supplies variables to both the `hippo` and `graphiti-mcp` containers.

The checked-in root `.env.example` is a Docker Compose template. It is not used by native Hippo unless you explicitly copy or source it yourself.

For the native setup, create or edit the service-specific env files instead:

```bash
cp hippo/.env.example hippo/.env
cp provider/graphiti/mcp_server/.env.example provider/graphiti/mcp_server/.env
```

Run Hippo directly from `hippo/`:

```bash
cd hippo
npm install
npm run build
npm start
```

This reads `hippo/.env`. It does not read the root `.env.example`.

For development mode:

```bash
cd hippo
npm run dev
```

Hippo expects Graphiti and Mem0 endpoints from environment variables in `hippo/.env`. Without Docker, `GRAPHITI_MCP_URL` usually points to `http://localhost:8000/mcp`.
