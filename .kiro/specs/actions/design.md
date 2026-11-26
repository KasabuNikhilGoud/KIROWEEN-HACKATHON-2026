# Spec: Action Suggestions — Design

- Detection: part of the ingestion extraction job (same LLM pass emits
  optional `suggested_actions[]`).
- Status machine: pending → approved | rejected. Approved payloads are
  MVP "recorded intent" only — no external side effects.
- UI: `/suggestions` page + badge count; item detail shows related
  suggestions with approve/reject buttons.
