# Hippo Graphiti provider inventory

Base: [getzep/graphiti at `ff7e29ccd127d8d9721b5cbb2163a6407ef915fe`](https://github.com/getzep/graphiti/tree/ff7e29ccd127d8d9721b5cbb2163a6407ef915fe). Compared file paths and contents of the ignored `graphiti/` tree against the 350 upstream files, excluding `.git/`. Paths below are relative to Graphiti. 18 modified (M), 4 added (A), 17 absent locally (D).

## Runtime and build inputs

Standalone MCP code, defaults and dependency inputs. The Dockerfile installs from the committed `uv.lock` with `uv sync --locked --no-group dev`; it does not install the root or HTTP server project.

```text
M mcp_server/config/config-docker-neo4j.yaml
M mcp_server/config/config.yaml
M mcp_server/docker/Dockerfile.standalone
M mcp_server/pyproject.toml
M mcp_server/src/graphiti_mcp_server.py
M mcp_server/src/models/edge_types.py
M mcp_server/src/services/factories.py
M mcp_server/src/services/queue_service.py
M mcp_server/uv.lock
A mcp_server/src/utils/time_decay.py
```

## MCP test suite

The inventory below records changes in the ignored checkout. The tracked redistribution keeps focused local regression tests (`test_core_parity.py`, `test_time_decay.py`), plus their fixtures and pytest configuration. The broader upstream integration suite is not copied or installed in the image.

```text
M mcp_server/tests/test_core_parity.py
A mcp_server/tests/test_time_decay.py
```

## Excluded from standalone provider runtime

Other deployment examples, docs, assets, CI, CLA records, and root or HTTP server dependency/test changes are not required by the standalone MCP image. Local absences do not imply upstream files should be deleted.

```text
M examples/ecommerce/runner.ipynb
M examples/langgraph-agent/tinybirds-jess.png
M images/arxiv-screenshot.png
M mcp_server/README.md
M pyproject.toml
M server/pyproject.toml
M server/uv.lock
M uv.lock
A mcp_server/docker/docker-compose-aura.yml
A server/tests/test_live_falkordb_int.py
D .github/dependabot.yml
D .github/secret_scanning.yml
D .github/workflows/ai-moderator.yml
D .github/workflows/cla.yml
D .github/workflows/claude-code-review-manual.yml
D .github/workflows/claude-code-review.yml
D .github/workflows/claude.yml
D .github/workflows/codeql.yml
D .github/workflows/lint.yml
D .github/workflows/mcp-server-tests.yml
D .github/workflows/pr-triage.yml
D .github/workflows/release-graphiti-core.yml
D .github/workflows/release-mcp-server.yml
D .github/workflows/release-server-container.yml
D .github/workflows/typecheck.yml
D .github/workflows/unit_tests.yml
D signatures/version1/cla.json
```

## License

Graphiti uses Apache-2.0, not Hippo’s MIT license. The Hippo root retains its MIT `LICENSE`; the vendored provider retains the upstream Apache `LICENSE` in `provider/graphiti/mcp_server/`. Every tracked file derived from and modified against the pinned upstream commit carries a prominent `Hippo modifications` notice with that commit. Unchanged upstream files remain untouched; locally added files are listed above. When redistributing, include that license and preserve applicable attribution notices. No upstream `NOTICE` file was present at this revision.

## Published standalone provider

The tracked redistribution is `provider/graphiti/mcp_server/` (Apache `LICENSE`, `README.md`, source, configuration, standalone Dockerfile, `pyproject.toml`, `uv.lock`, and MCP tests). Compose builds this path. The ignored `graphiti/` checkout is not required or shipped.
