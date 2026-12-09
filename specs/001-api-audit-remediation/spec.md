# Feature Specification: API Audit and Remediation

**Feature Branch**: `001-api-audit-remediation`

**Created**: 2026-12-09

**Status**: Draft

**Input**: User description: "Define a comprehensive technical and architectural audit of the Movfit API, followed by the remediation of all confirmed issues. The objective is to improve correctness, security, reliability, maintainability, performance, and architectural consistency without introducing unnecessary complexity or changing intended product behavior. The audit MUST cover the entire codebase (architecture, business rules, bugs and edge cases, security, data integrity, HTTP contracts, type safety and error handling, duplication and dead code, performance, tests, observability and operations, naming and organization). Every module and boundary MUST be audited; every finding MUST include evidence, affected components, severity, impact, and acceptance criteria; confirmed defects, potential risks, and subjective improvements MUST be distinguished; intended behavior and backward compatibility MUST be preserved; no new features or unnecessary architectural changes; ambiguous business requirements MUST NOT be resolved by assumption; corrections MUST comply with the constitution and be verified by automated regression tests. The audit is complete only when every finding has been addressed or has a justified disposition, and all audited areas have recorded verification results."

## Clarifications

### Session 2026-12-09

- Q: Should capabilities required by the constitution but missing from the API be implemented within this audit? → A: Implement those achievable with what the project already uses; those needing a new tool, service, or data migration are documented and implemented only with individual owner approval.
- Q: Is there a published app or real user data in production that corrections must preserve? → A: No. Nothing is in production; contracts and the database schema may change freely when a correction requires it, as long as it is documented.
- Q: When does the owner approve the start of corrections: after the full audit or module by module? → A: Audit everything first; the owner reviews the report once, then corrections start, ordered by severity.
- Q: How many daily active users must the API serve well in the first year? → A: Up to 10,000.
- Q: What is the maximum acceptable response time for a common operation? → A: 95% of responses within 500 ms, measured at the server; operations depending on external services are assessed separately.

## User Scenarios & Testing *(mandatory)*

The primary actor is the **project owner**, who reads the audit, decides on open questions, and
approves changes. The future mobile app and its end users are the beneficiaries. Nothing is in
production yet.

### User Story 1 - Know the real state of the API (Priority: P1)

The project owner receives an audit report covering every module and cross-cutting boundary, with
each finding classified, ranked by severity, and backed by evidence.

**Why this priority**: Nothing can be safely fixed or prioritized before it is known and verified.
The report is valuable even if no code changes.

**Independent Test**: Check the report's coverage matrix against the codebase inventory and sample
findings to confirm that the cited evidence reproduces the stated problem.

**Acceptance Scenarios**:

1. **Given** the codebase inventory, **When** the audit is complete, **Then** every module and
   cross-cutting component has a recorded result for every audit dimension (findings, no findings,
   or not applicable with a reason).
2. **Given** any finding, **When** the owner reads it, **Then** it states classification, severity,
   evidence, affected components, impact, and acceptance criteria.
3. **Given** a behavior whose intent cannot be established from the code, tests, or project
   documents, **When** it is audited, **Then** it is recorded as an open question for the owner and
   left unchanged.

---

### User Story 2 - Remove dangerous defects (Priority: P2)

Confirmed Critical and High defects (for example, access to another user's data, data loss or
corruption, authentication bypass, wrong health or nutrition results, crashes) are corrected.

**Why this priority**: These can harm users or the product now.

**Independent Test**: For each corrected finding, its regression test fails on the previous code
and passes on the corrected code, and the full verification suite stays green.

**Acceptance Scenarios**:

1. **Given** a confirmed Critical or High defect, **When** it is corrected, **Then** a test that
   reproduced it now passes and its acceptance criteria are met.
2. **Given** a correction that requires breaking a public contract or the database schema,
   **When** it is implemented, **Then** its finding documents the change and what the mobile app
   must adapt.

---

### User Story 3 - Clear the remaining confirmed defects (Priority: P3)

Confirmed Medium and Low defects are corrected, including constitutional violations, contract and
documentation inaccuracies, duplication, dead code, and unused dependencies. Potential risks and
improvement opportunities receive a written disposition.

**Why this priority**: Improves maintainability and consistency once users are protected.

**Independent Test**: The findings register has no finding without a final disposition, and the
final verification record is complete.

**Acceptance Scenarios**:

1. **Given** the findings register, **When** the work is declared complete, **Then** every finding
   has a final disposition with justification and, if fixed, a verification reference.
2. **Given** a change with no intended behavior change (cleanup, renaming, restructuring), **When**
   it is applied, **Then** existing tests and checks pass without altering their expected behavior.

---

### Edge Cases

- A finding turns out to be a false positive or not reproducible: it is kept and closed as
  rejected, with the reason.
- A fix uncovers new problems: they are added to the register and follow the same rules.
- An existing test asserts behavior that appears wrong: the intent is confirmed with the owner
  before the test is changed.
- A new data constraint conflicts with data in an existing non-production database: the conflict
  is documented, and no database is reset and no data deleted without owner approval.
- A problem cannot be verified because it depends on an external service or the production
  environment: it is recorded as a potential risk, stating what could not be checked.
- A Critical security problem is found during the audit: the owner is told immediately, without
  waiting for the full report.
- A product capability described in project documents does not exist yet: it is noted as out of
  scope, not treated as a defect to implement.

## Requirements *(mandatory)*

### Functional Requirements

**Audit coverage**

- **FR-001**: The audit MUST start with an inventory of all modules and cross-cutting components,
  including at least: auth, body-measurement, diet (with meal planner and recipes), food,
  health-profile, hydration, macro-target, mail, nutrition, onboarding, profile, step-count,
  upload, user, weather, weight-log, workout, shared and application-wide code, the HTTP layer,
  infrastructure, persistence schema and migrations, tests, configuration, tooling, and
  dependencies.
- **FR-002**: Each inventory item MUST be assessed against these dimensions: (1) architecture and
  constitutional compliance; (2) business rules, invariants, and workflows; (3) bugs, edge cases,
  and invalid states; (4) authentication, authorization, data isolation, and sensitive data;
  (5) data model, constraints, transactions, and integrity; (6) HTTP contracts, status codes, and
  API documentation; (7) type safety, runtime validation, asynchronous operations, and error
  handling; (8) duplication, dead code, redundant abstractions, and dependencies; (9) performance
  and resource consumption; (10) test coverage, reliability, and test-first practice;
  (11) logging, monitoring, configuration, and operational reliability; (12) naming,
  organization, and project rules.
- **FR-003**: A baseline of type checking, linting, unit tests, end-to-end tests, build, and test
  coverage MUST be recorded before any correction, including pre-existing failures.

**Findings**

- **FR-004**: Every finding MUST have a unique identifier, classification, dimension, severity,
  evidence (code location plus reproduction or reasoning), affected components, impact, and
  testable acceptance criteria.
- **FR-005**: Classification MUST be one of: **Confirmed defect** (demonstrably violates an
  intended behavior, security expectation, or project rule), **Potential risk** (plausible but not
  demonstrated), or **Improvement opportunity** (preference with no demonstrated violation).
- **FR-006**: Severity MUST be one of: **Critical** (exploitable security flaw, cross-user data
  exposure, data loss, or outage), **High** (wrong results or broken main workflow, or serious
  weakness that needs specific conditions), **Medium** (incorrect edge-case behavior, contract
  inconsistency, or notable maintainability or performance cost), **Low** (cosmetic or minor
  consistency issue).
- **FR-007**: The report MUST NOT contain secret values or real personal or health data.

**Remediation**

- **FR-008**: No correction may start until the audit of all inventory items is complete and the
  owner has reviewed the report once. Corrections then proceed in order of severity. Critical
  security problems are still reported immediately, but corrected only after that review.
- **FR-009**: Every confirmed defect MUST be corrected, unless the owner approves another
  disposition.
- **FR-009a**: A capability required by the constitution but missing is a confirmed defect. It MUST
  be implemented when achievable with the tools, services, and stored data the project already has.
  If it needs a new tool, a new service, or a data migration, it MUST be documented and implemented
  only after the owner approves that item individually; without approval it ends as Deferred or
  Accepted risk.
- **FR-010**: Potential risks MUST be either confirmed (and then treated as defects) or given a
  justified disposition. Improvement opportunities MUST NOT be implemented without owner approval.
- **FR-011**: Every behavioral correction MUST be preceded by an automated regression test that
  fails for the expected reason and passes after the correction.
- **FR-012**: Corrections MUST NOT add product features, unrelated changes, or abstractions and
  dependencies without a present need.
- **FR-013**: Architectural and technology changes MUST have written justification and owner
  approval before implementation. Breaking changes to public contracts, repository contracts, or
  the database schema are pre-approved only when a correction requires them (see CP-001).
- **FR-014**: Ambiguous business requirements MUST be put to the owner as explicit questions; the
  affected behavior stays unchanged until answered.
- **FR-015**: Each correction MUST be traceable to its finding identifier and comply with the
  constitution and project rules.

**Completion**

- **FR-016**: Every finding MUST end with one disposition: Fixed, Rejected (not a real problem),
  Deferred, Accepted risk, or Declined (improvement not pursued). All except Fixed require a
  justification; Deferred and Accepted risk also require owner approval.
- **FR-017**: A final verification record MUST show the result for every inventory item and
  dimension and compare the final checks with the baseline.

### Security, Privacy, Performance, and Compatibility Requirements

- **SP-001**: All routes MUST be confirmed to require authentication unless explicitly public, and
  all user-owned data access MUST be confirmed to be scoped to the authenticated user.
- **SP-002**: Audit probing and reproduction MUST use local or test environments and synthetic
  data; production systems and data MUST NOT be touched.
- **PF-001**: No correction may increase the number of data queries or the response size of an
  existing operation unless required for correctness and recorded in its finding.
- **PF-002**: Every performance defect MUST state a measurement before correction, a target, and
  the measurement after (such as query count, response time, or payload size).
- **PF-003**: Growable collections returned without a bound and per-item repeated queries MUST be
  recorded as findings.
- **PF-004**: The design load is up to 10,000 daily active users in the first year. A performance
  problem is a confirmed defect when it breaks PF-003 or can be shown to degrade operations at that
  load; optimizations that only matter beyond it are improvement opportunities.
- **PF-005**: At the design load, 95% of responses of each common operation MUST complete within
  500 ms, measured at the server. Missing this is a confirmed defect. Operations that depend on
  external services (such as weather, email, and file upload) are assessed separately, with a
  target stated in each finding.
- **CP-001**: Intended product behavior MUST be preserved. Backward compatibility of contracts and
  schema may be broken only when a correction requires it, without a new API version; each such
  change MUST be documented in its finding with a migration note for the mobile app.

### Key Entities

- **Inventory item**: A module or cross-cutting component in scope; has one result per dimension.
- **Finding**: One problem or opportunity, with the attributes in FR-004 and a disposition.
- **Open question**: A business ambiguity awaiting the owner's answer; linked to findings.
- **Verification record**: Baseline and final check results and the coverage matrix.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of inventory items have a recorded result for all 12 dimensions.
- **SC-002**: 100% of findings have every required attribute and a final disposition.
- **SC-003**: Zero confirmed Critical or High defects remain without a final disposition; each one
  not fixed has explicit owner approval.
- **SC-004**: 100% of behavioral corrections have a regression test demonstrated to fail before and
  pass after.
- **SC-005**: All quality checks pass at completion, and test coverage is not lower than the
  baseline.
- **SC-006**: 100% of breaking changes are tied to a finding that requires them and have a
  migration note; zero are undocumented.
- **SC-007**: Zero new product features and zero unapproved architectural or technology changes.
  Closing a constitutional gap under FR-009a is not a new product feature.
- **SC-008**: Every performance correction meets the target stated in its finding, and common
  operations respond within 500 ms for 95% of requests at 10,000 daily active users.

## Assumptions

- Scope is this backend repository only. Mobile apps and production infrastructure are not audited
  beyond what the repository configures.
- Intended behavior is established from the owner's answers, the constitution, project documents,
  API documentation, and existing tests, in that order of authority.
- This work is the "own approved work" the constitution requires for fixing existing violations.
- Historical test-first practice cannot be proven for existing code; it is assessed through current
  coverage and test quality, while new corrections follow test-first strictly.
- Coverage is a guide for finding untested behavior; no new coverage percentage target is imposed.
- Remediation is delivered incrementally, ordered by severity.
- Dependency review includes known vulnerabilities as well as unused packages.
