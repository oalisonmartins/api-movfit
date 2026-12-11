# Subagents

- **Delegation:** Delegate complex tasks to subagents to save tokens and maximize task execution. Run independent steps in parallel; chain dependent steps, feeding each output into the next.
- **Review:** ALWAYS finish with a reviewer subagent that:
  1. Checks every task requirement is met, with no overreach or misreading.
  2. Delegates fixes to specialized subagents, then re-reviews only those changes until everything passes.
  3. Saves a report to `docs/tasks/` listing each change and its reason.
