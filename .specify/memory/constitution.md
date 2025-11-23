<!--
Sync Impact Report (2025-11-19):
- Version: None → 1.0.0 (Initial ratification)
- Principles Added: 
  * I. Minimum Viable Product (最小功能产品)
  * II. Specification-Driven Development
  * III. Independent User Stories
  * IV. Test-First Development
  * V. Incremental Delivery
- Templates Status:
  ✅ plan-template.md - Already aligned with constitution check requirements
  ✅ spec-template.md - Already implements prioritized, independently testable user stories
  ✅ tasks-template.md - Already organized by user story for independent implementation
- Follow-up: None required
-->

# SpecKit Constitution

## Core Principles

### I. Minimum Viable Product (最小功能产品)

Every feature MUST be designed and implemented as a Minimum Viable Product:

- **User stories MUST be prioritized** (P1, P2, P3, etc.) by business value and user impact
- **Each user story MUST be independently deliverable** - P1 alone constitutes a viable MVP
- **Implementation proceeds by priority** - P1 implemented and deployed before P2 begins
- **Lower priority stories are optional** - P2/P3 can be deferred or cancelled without invalidating P1
- **No premature optimization** - Build what users need now, not what they might need later

**Rationale**: Maximizes learning, minimizes waste, and ensures that every development cycle delivers tangible user value. If only P1 is ever built, it should still solve a real user problem.

### II. Specification-Driven Development

All work begins with a complete specification:

- **Feature specifications MUST be written first** using `spec-template.md`
- **User scenarios MUST be concrete and testable** using Given-When-Then format
- **Requirements MUST be explicit** - no implicit assumptions or "we'll figure it out later"
- **Unclear requirements MUST be marked** with `[NEEDS CLARIFICATION: ...]` and resolved before implementation
- **Specifications are living documents** - updated when requirements change

**Rationale**: Eliminates ambiguity, ensures shared understanding, and prevents rework from misaligned expectations.

### III. Independent User Stories

User stories MUST be decomposable into independently testable slices:

- **Each user story is a vertical slice** - from UI/API to data layer
- **Stories MUST NOT depend on other stories** - P1 works without P2/P3 existing
- **Each story delivers end-to-end value** - users can accomplish a complete task
- **Independent testing is mandatory** - each story has its own acceptance tests
- **Stories can be deployed independently** - feature flags or modular releases

**Rationale**: Enables parallel development, reduces integration risk, and allows incremental value delivery.

### IV. Test-First Development

Tests MUST be written before implementation (when tests are requested):

- **Red-Green-Refactor cycle strictly enforced**:
  1. Write test → Test fails (RED)
  2. Implement minimum code to pass (GREEN)
  3. Refactor while keeping tests green
- **Contract tests for APIs/interfaces** - define behavior boundaries first
- **Integration tests for user journeys** - verify end-to-end story completion
- **Tests are acceptance criteria** - if tests pass, story is done
- **Tests are optional** - only include when explicitly requested in specification

**Rationale**: Tests as specifications ensure correctness, prevent regression, and document intended behavior.

### V. Incremental Delivery

Work MUST progress through structured phases:

- **Phase 0: Specification** - Write spec, gather requirements, clarify unknowns
- **Phase 1: Planning** - Create implementation plan, define architecture, identify risks
- **Phase 2: Task Breakdown** - Convert plan into prioritized, executable tasks organized by user story
- **Phase 3: Implementation** - Execute by user story priority (P1 → P2 → P3)
- **Checkpoints at phase boundaries** - review, validate, adjust before proceeding
- **Each phase builds on previous** - no skipping ahead, no parallel phase work

**Rationale**: Structured progression reduces risk, enables course correction, and ensures quality gates are met.

## Development Workflow

### Constitution Compliance

All work MUST verify compliance with these principles:

- **Constitution Check in plan.md** - explicit verification that feature aligns with all principles
- **Violations MUST be justified** - document in Complexity Tracking section with rationale
- **Templates enforce structure** - spec, plan, and task templates embody constitutional requirements
- **Review includes compliance check** - PRs/reviews verify adherence to principles

### Quality Gates

- **Specification complete** - all `[NEEDS CLARIFICATION]` markers resolved before planning
- **Plan validated** - architecture, dependencies, and risks identified before tasking
- **Tests written first** - RED state confirmed before implementation (when tests requested)
- **Story independently testable** - each user story verified in isolation
- **Priority order maintained** - P1 complete before P2 begins

## Governance

### Amendment Process

This constitution supersedes all other development practices:

- **Amendments require rationale** - document why change is needed
- **Version follows semantic versioning**:
  - **MAJOR**: Principle removed or fundamentally redefined (backward incompatible)
  - **MINOR**: New principle added or material expansion of existing principle
  - **PATCH**: Clarifications, wording improvements, typo fixes
- **Amendments update dependent templates** - ensure spec/plan/task templates remain aligned
- **Migration plan required for breaking changes** - existing work must be brought into compliance or explicitly exempted

### Versioning

**Version**: 1.0.0 | **Ratified**: 2025-11-19 | **Last Amended**: 2025-11-19
