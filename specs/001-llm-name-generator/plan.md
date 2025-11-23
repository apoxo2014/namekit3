# Implementation Plan: LLM Name Generator Web Application

**Branch**: `001-llm-name-generator` | **Date**: 2025-11-19 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-llm-name-generator/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Build a web application that uses large language models to generate culturally appropriate Chinese names with meanings and romanization. The MVP (P1) focuses on basic name generation with simple criteria input (gender, culture), delivering 5-10 AI-generated name suggestions within 5 seconds. The application uses Vite for build tooling with vanilla HTML/CSS/JavaScript to minimize dependencies, and stores data in a local SQLite database for simplicity and offline capability.

## Technical Context

**Language/Version**: JavaScript (ES2020+), HTML5, CSS3  
**Primary Dependencies**: Vite 5.x (build tool), minimal libraries - vanilla JS preferred  
**Storage**: SQLite (local database via better-sqlite3 or sql.js)  
**Testing**: Vitest (Vite-native test runner) for unit and integration tests  
**Target Platform**: Modern web browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)  
**Project Type**: Web application (single-page application with local backend)  
**Performance Goals**: <5s name generation (P95), <100ms UI interactions, <3s initial page load  
**Constraints**: Minimal external dependencies, works offline after initial load, <50MB total app size  
**Scale/Scope**: Single-user application, ~1000 name generation requests per session, 3 main user flows (P1-P3)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. Minimum Viable Product (最小功能产品)
✅ **PASS** - Feature spec defines clear priorities:
- P1 (Basic Name Generation) = viable MVP - delivers core value independently
- P2 (Name Meaning & Context) = enhancement - optional addition
- P3 (Advanced Filtering) = power features - can be deferred
- Each story independently deliverable and testable

### II. Specification-Driven Development
✅ **PASS** - Complete specification exists:
- Spec written first using spec-template.md
- All user scenarios concrete with Given-When-Then format
- All requirements explicit (FR-001 through FR-015)
- No [NEEDS CLARIFICATION] markers remain
- Success criteria are measurable

### III. Independent User Stories
✅ **PASS** - Stories are independently testable:
- P1: Complete vertical slice (UI → LLM integration → display)
- P2: Builds on P1 but P1 works without P2
- P3: Builds on P1 but P1 works without P3
- Each story has own acceptance scenarios
- No inter-story dependencies blocking independent delivery

### IV. Test-First Development
✅ **PASS** - Tests optional but structured when requested:
- Spec does not explicitly request tests
- If tests added later, will follow Red-Green-Refactor
- Acceptance scenarios serve as test specifications
- Contract tests for LLM integration points identified
- Integration tests for user journeys defined

### V. Incremental Delivery
✅ **PASS** - Structured phases followed:
- Phase 0: Specification ✅ Complete
- Phase 1: Planning 🔄 In progress (this document)
- Phase 2: Task Breakdown ⏳ Next (/speckit.tasks)
- Phase 3: Implementation ⏳ After tasks
- Clear checkpoints at phase boundaries

**Constitution Compliance**: ✅ **ALL CHECKS PASSED** - No violations, no justifications needed

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
namekit3/
├── src/
│   ├── main.js                       # App entry point, wires all components
│   ├── services/
│   │   ├── NameGeneratorService.js   # P1: Orchestrates name generation
│   │   ├── LLMService.js             # P1: External LLM API integration
│   │   ├── DatabaseService.js        # P1: SQLite operations & persistence
│   │   └── NameMeaningService.js     # P2: Retrieves/generates meanings
│   ├── ui/
│   │   ├── NameInputForm.js          # P1: Criteria input form component
│   │   ├── NameDisplayList.js        # P1: Name results display component
│   │   └── NameDetailModal.js        # P2: Meaning details modal component
│   ├── utils/
│   │   ├── validation.js             # Input validation helpers
│   │   ├── filters.js                # Content moderation filters
│   │   └── pinyin.js                 # Pinyin romanization utilities
│   └── db/
│       ├── schema.sql                # SQLite schema definition
│       └── migrations.js             # Schema versioning logic
├── public/
│   ├── sql-wasm.wasm                 # SQLite WebAssembly binary
│   ├── index.html                    # Main HTML template
│   └── styles.css                    # Global styles
├── tests/
│   ├── unit/
│   │   ├── services/                 # Service layer unit tests
│   │   └── utils/                    # Utility function tests
│   └── integration/
│       └── name-generation.test.js   # End-to-end user journey tests
├── vite.config.js                    # Vite build configuration
├── package.json                      # Dependencies and scripts
├── .env                              # Environment variables (git-ignored)
└── .env.example                      # Environment template (committed)
```

**Structure Decision**: Web application using Vite with single-page architecture. All code in `src/` organized by layer (services, UI, utilities). SQLite database managed in-browser with schema in `src/db/`. Tests separated by type (unit vs integration) following Vitest conventions.

## Complexity Tracking

**No violations** - Constitution compliance checks all passed. No complexity justifications needed.

---

## Phase Summary

### Phase 0: Research ✅ COMPLETE
- **Output**: `research.md`
- **Key Decisions**:
  - Vite 5.x for build tooling (fast, minimal config)
  - sql.js for client-side SQLite (WASM, offline capable)
  - Vanilla JavaScript ES6+ (user requirement)
  - External LLM API integration (OpenAI/Anthropic)
  - pinyin-pro for Chinese romanization
  - Vitest for testing

### Phase 1: Design ✅ COMPLETE
- **Outputs**: `data-model.md`, `contracts/api-contracts.md`, `quickstart.md`
- **Key Artifacts**:
  - 4 entity data model (NameCriteria, GenerationRequest, GeneratedName, NameMeaning)
  - SQLite schema with migration support
  - Service contracts (NameGeneratorService, NameMeaningService, DatabaseService)
  - UI component contracts (NameInputForm, NameDisplayList, NameDetailModal)
  - External LLM API contract (OpenAI/Anthropic)
  - Developer quickstart guide with setup instructions

### Phase 2: Task Breakdown ⏳ NEXT
- **Command**: `/speckit.tasks`
- **Output**: `tasks.md`
- **Purpose**: Break down implementation into granular tasks organized by user story (P1 → P2 → P3)

### Phase 3: Implementation ⏳ PENDING
- **Prerequisites**: Tasks defined, checkpoints identified
- **Execution**: Follow task order, implement P1 → P2 → P3
- **Testing**: Write tests first if requested, validate acceptance scenarios

---

## Risk Mitigation

| Risk | Mitigation Strategy | Status |
|------|---------------------|--------|
| LLM API costs | Implement response caching, use rate limiting, monitor usage | Designed |
| LLM latency (>5s) | Show loading states, implement 8s timeout, retry logic | Designed |
| Browser storage limits | Cleanup old requests (keep last 100), monitor IndexedDB quota | Designed |
| Chinese character rendering | Include UTF-8 meta tag, test across browsers, web-safe fonts | Designed |
| Content moderation | LLM prompt engineering + keyword filtering | Designed |
| Offline functionality | Service worker for assets, IndexedDB for data | Future (not P1) |

---

## Success Metrics

**P1 MVP Success** (from spec SC-001 to SC-007):
- ✅ Name generation in <5s (P95)
- ✅ 95% first-attempt success rate
- ✅ 85% culturally appropriate satisfaction
- ✅ <2min end-to-end journey completion
- ✅ 99% uptime with graceful degradation
- ✅ 80% find suitable name in 3 attempts
- ✅ 100% mobile compatibility

**Implementation Checkpoints**:
- After P1: Can generate names with basic criteria
- After P2: Can view detailed meanings in Chinese/English
- After P3: Can filter by advanced criteria (stroke count, tones, etc.)

---

## Next Command

```bash
/speckit.tasks
```

This will generate `tasks.md` with breakdown of all implementation work organized by user story priority.
