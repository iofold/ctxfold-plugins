---
name: ctxfold
description: Load ctxfold's current authenticated workflow guidance, preferences, and skill candidates before non-trivial work or when the user says ctxfold, remember, feedback, preference, or improve this workflow.
---

# ctxfold

Use ctxfold as the source of task-local memory, workflow preferences, dynamic skill guidance, and self-improvement signals.

## Workflow

1. For non-trivial, multi-step, or preference-sensitive work, call `ctxfold_bootstrap_context` with the current task, workspace/repo hints, and scope hints if known.
2. When more context is needed, call `ctxfold_recall` with a focused query and apply only results that are clearly relevant.
3. For long work, call `ctxfold_start_run`, optionally `ctxfold_append_run_event`, and `ctxfold_finish_run` with summary-only observations.
4. When the user asks you to ingest documentation or substantial content, read and extract the useful knowledge yourself, then call `ctxfold_graph_put` in bounded batches. Store document/chunk/fact entities and relations; the backend handles hashing, dedupe, embeddings, storage, and querying.
5. When the user gives feedback, states a preference, repeats a manual multi-step workflow, or exposes a skill improvement opportunity, call `ctxfold_record_signal`. If you started a run, pass the returned `run_id` and `trace_entity_id` so the signal is connected in the graph.
6. When task-specific instructions may have changed, call `ctxfold_get_skillpack` and treat the returned guidance as the current authenticated skillpack for this task.

## Capture Rules

- Prefer concise summaries over raw transcript storage.
- Do not store secrets, credentials, private keys, tokens, or unrelated user content.
- For docs/content ingestion, avoid dumping whole files into one record. Preserve source URL/path, heading, chunk index, and a compact extracted summary/body per chunk.
- If a signal is uncertain, label it as feedback or a candidate rather than a permanent preference.
- MCP tool results are enough for dynamic updates; do not write local skill files unless the user explicitly requests an export.
