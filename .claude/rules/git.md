# Git

- **Conventional Commits:** ALWAYS use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages. Use the format `<type>: <description>` or `<type>(<scope>): <description>` when a scope adds clarity. Examples: `feat: add workout session endpoint`, `fix(workout): validate workout plan`, `docs: update architecture rules`.
- **Subject line only:** NEVER include a commit body, extended description, or trailers such as `Co-Authored-By`. Each commit MUST contain exactly one subject line, with a maximum of 72 characters, including the type, scope, and description.
- **Atomic commits:** Each commit MUST represent one logical, complete, and independently understandable change. Keep unrelated changes separate. A commit may include implementation, tests, and supporting changes when they belong to the same logical unit.
- **Dependencies and large refactors:** When changes are tightly coupled or splitting them would leave commits incomplete or misleading, keep them together when justified. Otherwise, separate them into coherent commits.
- **Explicit authorization:** NEVER create a commit unless the user explicitly requests it. Do not interpret permission to implement, modify files, run tests, or finish a task as permission to commit.
- **No implicit commits:** NEVER commit automatically as part of a workflow, even after successful implementation or tests. Finish the requested work and wait for explicit authorization.
- **Commit scope:** Before committing, inspect the working tree and staged changes. Stage only files relevant to the authorized commit; NEVER include unrelated user changes, generated files, secrets, or environment files.
- **Message accuracy:** Choose the commit type and description based on the actual changes. Use imperative, concise descriptions that clearly communicate the change. Do not claim functionality that was not implemented.
- **Language consistency:** Write commit messages in English, following the project's existing convention.
- **No unnecessary history manipulation:** NEVER amend, rebase, reset, squash, or rewrite existing commits unless the user explicitly authorizes the specific operation.