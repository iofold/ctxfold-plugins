# ctxfold Plugins

Installable ctxfold plugin bundles for Claude and Codex clients.

The plugin teaches the agent to use ctxfold MCP tools for:

- task-scoped context recall
- dynamic skill guidance
- summary-only run traces
- user feedback, preferences, and workflow learnings
- agent-led documentation/content ingestion through `ctxfold_graph_put`

## Hosted MCP

Default MCP URL:

```text
https://ctxfold-mcp.dev1.ctxmill.com/mcp
```

The hosted MCP endpoint is expected to use WorkOS/AuthKit OAuth and expose:

```text
/.well-known/oauth-protected-resource
```

## Quick Start

1. Install the marketplace directory for your client:

```text
claude-marketplace/
codex-marketplace/
```

2. Let the client connect to the hosted `ctxfold` MCP server.

3. Complete the WorkOS/AuthKit OAuth prompt when the MCP client asks for authentication.

4. Start a session and ask the agent to use `ctxfold` for recall, feedback capture, workflow learnings, or documentation ingestion.

## Claude

Use the marketplace directory:

```text
claude-marketplace/
```

It contains:

```text
.claude-plugin/marketplace.json
plugins/ctxfold/.claude-plugin/plugin.json
plugins/ctxfold/.mcp.json
plugins/ctxfold/skills/ctxfold/SKILL.md
plugins/ctxfold/hooks/hooks.json
plugins/ctxfold/scripts/ctxfold-hook.mjs
plugins/ctxfold/bin/ctxfold
```

## Codex

Use the marketplace directory:

```text
codex-marketplace/
```

It contains:

```text
.agents/plugins/marketplace.json
plugins/ctxfold/.codex-plugin/plugin.json
plugins/ctxfold/.mcp.json
plugins/ctxfold/skills/ctxfold/SKILL.md
plugins/ctxfold/hooks/hooks.json
plugins/ctxfold/scripts/ctxfold-hook.mjs
plugins/ctxfold/bin/ctxfold
```

## Pilot Status

This is a pilot plugin bundle. Use it with a supervised first user until WorkOS org membership and ctxfold workspace/scope policy are fully connected.
