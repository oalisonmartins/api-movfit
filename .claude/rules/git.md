---
description: Apply when performing Git operations, staging changes, or creating commit messages.
---

# Git

- **Authorization:** NEVER commit, push, or rewrite history without explicit authorization for the specific operation.
- **Format:** ALWAYS use Conventional Commits with a single imperative English subject of at most 72 characters. No bodies or trailers.
- **Atomicity:** Each commit MUST represent one complete logical change. Separate unrelated changes; keep tightly coupled changes together.
- **Staging:** Inspect diffs before committing. Stage only relevant changes, preserving unrelated user modifications and excluding secrets.
- **Accuracy:** Commit messages MUST reflect the actual staged changes.
