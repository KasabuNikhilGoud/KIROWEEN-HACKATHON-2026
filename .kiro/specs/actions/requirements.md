# Spec: Action Suggestions (Human-in-the-Loop)

## Requirements

- US-1: As a user, I want the system to detect tasks/deadlines in my
  captured information and suggest actions I can approve or reject.
  - Acceptance criteria:
    - [ ] Extraction produces `suggestions` rows (type: reminder/tag/follow-up)
    - [ ] Suggestions show source context (where it was detected)
    - [ ] Approve/reject endpoints; rejected suggestions hidden by default
    - [ ] NOTHING is created externally without explicit approval
      (no emails, no calendar writes in MVP — approval records intent)

## Design

- `suggestions` table: item_id, type, payload (e.g. deadline), status
  (pending/approved/rejected), created_at.
- Suggestions surface in a dedicated UI section + inline on item detail.
- This is the Frankenstein "human approval" differentiator — keep it
  visible in the demo.

## Tasks

- [ ] Suggestions table + extraction hook
- [ ] Approve/reject endpoints
- [ ] Suggestions UI (list + inline)
- [ ] Demo script beat: show a detected deadline → approve it
