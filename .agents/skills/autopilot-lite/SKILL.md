---
name: autopilot-lite
description: Implement one dungeonRPG_DEMO issue locally with focused tests and self-review when the user requests the lightweight workflow. Use full autopilot for independent verification.
---

Read issue N and only the dependency details needed to check readiness. Use the brief path from `node scripts/workflow.mjs brief N`. Preserve prior decisions. Record the criteria, affected files, risk and smallest testable plan above `## Evidence`.

Implement the scoped change and test the affected domain rules. Run pnpm test and pnpm build for app changes. Exercise changed UI in a browser. For sprite work check anchors, direction and contrast. For movement test both directions of each changed exit and held input across overlays.

Review the actual diff including new files. Correct failures and rerun relevant checks. Append a dated `## Log` below the evidence heading with observed results, gaps and self-review scope. Keep self-review separate from Challenge and QA verdicts.

Use a specialist only for a concrete unresolved risk or requested independent check. For requested delivery obtain the independent challenge and regress evidence required by ship-pr on the current change. Preserve the existing verification gate. Keep changes local unless the user requests delivery.
