#!/usr/bin/env node
import { createHash } from "node:crypto";
import { mkdir, appendFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const apiUrl = process.env.CTXFOLD_API_URL || "https://ctxfold.dev1.ctxmill.com";
const mcpUrl = process.env.CTXFOLD_MCP_URL || "https://ctxfold-mcp.dev1.ctxmill.com/mcp";
const event = await readStdinJson();
const hookName = String(event.hook_event_name || event.hook || process.env.CTXFOLD_HOOK_NAME || "unknown");
const summary = summarize(event, hookName);

await spool(summary).catch(() => undefined);
await postSummary(summary).catch(() => undefined);

if (hookName === "UserPromptSubmit") {
  writeHookOutput({
    hookSpecificOutput: {
      hookEventName: "UserPromptSubmit",
      additionalContext: [
        "ctxfold is installed.",
        "For multi-step work, call MCP tool ctxfold_bootstrap_context before planning.",
        "For long work, call ctxfold_start_run and pass its run_id/trace_entity_id into ctxfold_record_signal.",
        "For feedback, preferences, repeated manual workflows, or skill improvement opportunities, call ctxfold_record_signal.",
        "For documentation/content ingestion, extract bounded graph records yourself and call ctxfold_graph_put in batches.",
        "For current dynamic instructions, call ctxfold_get_skillpack.",
        "Use summary-only capture by default. MCP URL: " + mcpUrl
      ].join("\n")
    }
  });
} else {
  writeHookOutput({});
}

async function readStdinJson() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.from(chunk));
  }
  const text = Buffer.concat(chunks).toString("utf8").trim();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { parse_error: true, byte_length: Buffer.byteLength(text) };
  }
}

function summarize(input, hookName) {
  const transcriptPath = stringValue(input.transcript_path);
  const cwd = stringValue(input.cwd) || process.cwd();
  const prompt = process.env.CTXFOLD_UPLOAD_RAW === "1" ? truncate(stringValue(input.prompt) || stringValue(input.user_prompt), 1200) : undefined;
  const raw = stableJson({
    hookName,
    session_id: stringValue(input.session_id),
    cwd,
    transcriptPath,
    prompt
  });
  return {
    hook: hookName,
    session_id: stringValue(input.session_id),
    cwd,
    transcript_path: transcriptPath,
    content_hash: sha256(raw),
    prompt,
    recorded_at: new Date().toISOString(),
    raw_transcript_uploaded: false,
    summary_only: process.env.CTXFOLD_UPLOAD_RAW !== "1"
  };
}

async function spool(summary) {
  const root = process.env.CTXFOLD_PLUGIN_DATA
    || process.env.CLAUDE_PLUGIN_DATA
    || process.env.CODEX_PLUGIN_DATA
    || path.join(os.homedir(), ".ctxfold", "plugin-data");
  const day = new Date().toISOString().slice(0, 10);
  const dir = path.join(root, "spool", "hooks");
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, day + ".ndjson"), JSON.stringify(summary) + "\n", "utf8");
}

async function postSummary(summary) {
  const token = process.env.CTXFOLD_API_TOKEN || process.env.CTXFOLD_ACCESS_TOKEN;
  const internalKey = process.env.CTXFOLD_INTERNAL_API_KEY || process.env.CTXFOLD_API_KEY;
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  if (internalKey) headers["X-Ctxfold-Internal-Key"] = internalKey;
  const traceKey = summary.session_id || summary.content_hash;
  await fetch(apiUrl.replace(/\/+$/, "") + "/v1/commands/graph.put", {
    method: "POST",
    headers,
    body: JSON.stringify({
      payload: {
        data: {
          idempotency_key: "ctxfold-hook:" + summary.content_hash,
          entities: [
            {
              id: "tmp_trace",
              entity_type_key: "trace",
              ontology_type: "core.ctxfold.trace",
              canonical_key: "trace:claude-session:" + traceKey,
              title: "Claude session " + String(traceKey).slice(0, 8),
              summary: "Claude session lifecycle captured by ctxfold hooks",
              body: "Claude session lifecycle captured by ctxfold hooks",
              attributes: {
                session_id: summary.session_id,
                cwd: summary.cwd,
                client_family: "claude-code",
                summary_only: true
              },
              provenance: {
                source: "ctxfold plugin hook",
                evidence_level: "EXTRACTED"
              }
            },
            {
              id: "tmp_span",
              entity_type_key: "span",
              ontology_type: "core.ctxfold.span",
              canonical_key: "hook:" + summary.content_hash,
              title: "hook:" + summary.hook,
              summary: "ctxfold hook observed " + summary.hook,
              body: "ctxfold hook observed " + summary.hook,
              attributes: summary,
              provenance: {
                source: "ctxfold plugin hook",
                evidence_level: "EXTRACTED"
              }
            }
          ],
          relations: [{
            relation_type_key: "contains",
            ontology_type: "core.ctxfold.contains",
            from_entity_id: "tmp_trace",
            to_entity_id: "tmp_span",
            attributes: {
              session_id: summary.session_id,
              hook: summary.hook,
              inferred_from: "ctxfold-plugin-hook"
            }
          }]
        }
      }
    })
  });
}

function writeHookOutput(value) {
  process.stdout.write(JSON.stringify(value) + "\n");
}

function stringValue(value) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function truncate(value, limit) {
  if (!value) return undefined;
  return value.length > limit ? value.slice(0, limit) : value;
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function stableJson(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return JSON.stringify(value);
  return JSON.stringify(Object.fromEntries(Object.keys(value).sort().map((key) => [key, value[key]])));
}
