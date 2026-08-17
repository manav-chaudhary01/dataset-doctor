---
name: Imported test fixtures
description: How to interpret test failures caused by assets omitted from an imported repository.
---

When validating an imported project, a test can fail because the repository does not include a sample asset that the test assumes exists. Treat that separately from a code or dependency regression; do not invent production-like fixture data just to make the test pass.

**Why:** The imported AI Dataset Doctor repository had a single embedding test that expected a sample JPG under its data directory, while the rest of the suite and the running API were healthy.

**How to apply:** Confirm the missing path and test assumption, document the limitation, and propose restoring a deterministic fixture as follow-up work rather than changing unrelated runtime code.