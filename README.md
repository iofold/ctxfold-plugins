# ctxfold Plugins

Installable ctxfold plugin bundle for Claude Code (with a Codex variant alongside).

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

The hosted MCP endpoint uses WorkOS/AuthKit OAuth and exposes:

```text
/.well-known/oauth-protected-resource
/.well-known/oauth-authorization-server
```

## Claude Code: install

Inside Claude Code:

```text
/plugin marketplace add iofold/ctxfold-plugins
/plugin install ctxfold@ctxfold
```

On first MCP tool call, Claude Code triggers the WorkOS/AuthKit OAuth flow in your browser. Complete signup or login, consent to `ctxfold:read` and `ctxfold:write`, and the token is cached for subsequent calls.

### Try it

```text
Use ctxfold to bootstrap my context, then save that I prefer Bun over Node, then recall my preferences.
```

## Layout

```text
.claude-plugin/marketplace.json
plugins/ctxfold/.claude-plugin/plugin.json
plugins/ctxfold/.mcp.json
plugins/ctxfold/skills/ctxfold/SKILL.md
plugins/ctxfold/hooks/hooks.json
plugins/ctxfold/scripts/ctxfold-hook.mjs
plugins/ctxfold/bin/ctxfold
```

The Codex variant lives under `codex-marketplace/` with its own structure expected by Codex.

## Pilot Status

This is a pilot plugin bundle. Use it with a supervised first user until WorkOS org membership and ctxfold workspace/scope policy are fully connected.
