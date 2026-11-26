# Coding Standards

- TypeScript strict mode on frontend; Python type hints + ruff on backend.
- Small, testable functions; API routes thin, logic in services.
- All AI/LLM calls go through the provider adapter — no direct SDK calls
  scattered in business logic.
- Every DB query that returns user content must be scoped to the user.
- Write tests for parsing, search ranking, and extraction normalization —
  these are the fragile parts.
- Commit early/often; keep `.kiro/` committed (hackathon requirement).
