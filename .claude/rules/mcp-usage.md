# MCP Usage Rules

## 1. Serena MCP — Codebase Understanding

- Use Serena as the primary tool for understanding, navigating, and analyzing the existing codebase.
- Before implementing a feature, modifying existing code, or debugging an issue, inspect the relevant symbols, files, references, and call sites using Serena.
- Prefer targeted symbol-based retrieval over reading entire files or directories.
- Before creating new abstractions, utilities, components, or services, search the codebase for existing implementations and established patterns.
- Follow the existing architecture, naming conventions, and coding patterns unless there is a concrete reason to change them.
- Do not use Serena for general programming questions that do not require inspecting the project.
- Avoid repeated searches for information already retrieved and still relevant to the current task.

## 2. Context7 MCP — Documentation and API Accuracy

- Use Context7 when a task depends on library-specific APIs, configuration, recommended patterns, or version-dependent behavior.
- Prioritize the documentation for the exact library and version used in the project.
- Use Context7 when implementing unfamiliar APIs, resolving library-specific issues, or verifying potentially outdated assumptions.
- Prefer official documentation and minimal, targeted queries relevant to the current task.
- Do not use Context7 for basic language concepts, general programming knowledge, or project-specific questions that Serena can answer.
- Do not query documentation repeatedly when the necessary information has already been retrieved and remains applicable.

## 3. Maestro MCP — Mobile E2E Testing

- Use Maestro to validate real application behavior through UI automation when a task involves mobile user flows, navigation, forms, authentication, or other user-visible functionality.
- After implementing or modifying a feature that affects a user flow, run the relevant existing Maestro flows when the required environment is available.
- Before creating new flows, inspect existing Maestro tests and reuse or extend them where appropriate.
- Prefer targeted tests covering the changed behavior instead of running the entire test suite unnecessarily.
- Use Maestro to investigate UI-related bugs when reproducing them through the application is useful.
- Do not use Maestro for backend-only changes, internal refactoring without UI impact, or conceptual questions.
- Never claim that a test passed unless it was actually executed and its result was verified.
- If the device, emulator, application build, or MCP is unavailable, report the limitation clearly.

## 4. Tool Coordination

- Use only the MCPs relevant to the current task.
- For code changes, use Serena first to understand the existing implementation.
- Consult Context7 when documentation or version-specific behavior is relevant.
- Use Maestro after implementation when UI-level validation is necessary.
- For tasks requiring all three, follow this sequence: inspect the codebase with Serena, verify relevant APIs with Context7, implement the change, and validate the resulting user flow with Maestro.
- Avoid redundant tool calls, broad context retrieval, and unnecessary documentation searches.
- Use the smallest amount of retrieved context necessary to complete the task correctly.
- If a tool fails, do not silently assume the operation succeeded; use another approach only when appropriate and report any remaining limitations.