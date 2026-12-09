# Optional OpenCode plugins

Neither plugin is required to use the MCP tools. By default the repository only configures the local Hippo endpoint. Enable these integrations only in a project where the participants agree to send conversation content to your configured memory services.

- `plugins/hippo-auto.js` recalls context for prompts and errors and can submit session summaries for storage during compaction. It records local events under `.hippo/`. Pattern-based redaction cannot remove every secret.
- `plugins/hold-rating.tsx` adds a TUI shortcut for rating a conversation and sending context to Hippo. Its default project identifier is the working directory name; set `HIPPO_PROJECT_ID` to avoid collisions.

To try one, copy only that plugin into the target project's `.opencode/plugins/`. For the rating UI, merge this example's `tui.json` and `package.json` entries into the project's `.opencode/` configuration and install dependencies there. Do not overwrite existing configuration. Restart OpenCode. Remove the plugin and its TUI entry to disable it; disabling it does not delete stored memories.
