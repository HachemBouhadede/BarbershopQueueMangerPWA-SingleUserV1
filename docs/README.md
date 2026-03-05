# Build Freeze Pack

This folder translates the existing PRD into implementation-ready engineering decisions.

## Contents
- `PRD-v1-freeze.md`: sprint-0 freeze checklist and acceptance criteria.
- `adr/ADR-000-template.md`: ADR template.
- `adr/ADR-001..006`: initial decision set extracted from notebook PRD context.

## Workflow
1. Validate each ADR against NotebookLM PRD sources.
2. Mark ADR status from `Proposed` to `Accepted`.
3. Build only after all `Critical` ADRs are accepted.
