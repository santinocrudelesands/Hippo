<img src="assets/Hippo_Logo.png" width="96" alt="Hippo logo">

# Hippo

Hippo gives OpenCode one HTTP endpoint for memory. Tell it how you like answers, and it routes the preference to Mem0. Give it a project procedure, and it routes that to Graphiti.

Use this original router if your client already uses Streamable HTTP. For a new project, start with [HippoV2](https://github.com/santinocrudelesands/HippoV2), which offers a CLI, stdio MCP and a local document Wiki. V1 has no published support window.

## Try it: two memories, one endpoint

With Node.js 22 and npm, run this from the repository root:

```bash
cd hippo
npm ci
npm run build
cd ..
node examples/routing/demo.mjs
```

The demo sends two fictional memories through the real MCP tools using an in-process connection. The classifier, Mem0 and Graphiti are **fixtures**. You don't need accounts, keys, Docker or OpenCode. Nothing is saved to your memory services.

From a passing run:

```text
recall [paper-kite]: Before changing the parser, how do I check the types in Paper Kite?
- In Paper Kite, TypeScript checks run from hippo/ with npm run typecheck.
source: graphiti/fact-1
```

[Watch the captioned replay](docs/media/routing.gif) · [Read the full terminal output](docs/media/routing.txt) · [See the synthetic inputs](examples/routing/fixtures.mjs)

## Connect a live client

```text
OpenCode → Hippo (/mcp) → classifier and routing policy
                           ├─ personal preference → Mem0
                           └─ project procedure   → Graphiti → Neo4j
```

The live router sends candidate text to its configured classifier, even for a preview that makes no write. The selected backend receives the memory on a write. Graphiti can also send content to its configured model. Use synthetic data first; service and model calls may cost money.

Follow the [live setup](docs/quickstart.md#live-services), then [connect OpenCode](docs/guides/opencode-setup.md). Use the MCP `health` tool to check each dependency. An HTTP 200 from `/health` only tells you the process is up.

## Where next?

- [Tool reference](docs/reference/mcp-tools.md) and [docs index](docs/index.md)
- [Compare V1 and V2, migrate or roll back](docs/choosing-and-migrating.md)
- [Privacy](docs/operations/security-and-privacy.md) and [troubleshooting](docs/guides/troubleshooting.md)
- [Contributing](CONTRIBUTING.md) · [Private security reporting](SECURITY.md) · [Changelog](CHANGELOG.md) · [License](LICENSE)

## Licensing

The original Hippo code and project artwork are under the root [MIT license](LICENSE). The bundled Graphiti MCP service is third-party Apache-2.0 code with local modifications; see its [license](provider/graphiti/mcp_server/LICENSE) and [provenance](provider/INVENTORY.md). These licenses apply to their respective files.
