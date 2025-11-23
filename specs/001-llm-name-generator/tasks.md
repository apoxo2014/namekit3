# Tasks: LLM Name Generator Web Application

**Feature**: 001-llm-name-generator  
**Branch**: `001-llm-name-generator`  
**Input**: Design documents from `/specs/001-llm-name-generator/`  
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/api-contracts.md ✅

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `- [ ] [ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

**Project Structure** (from plan.md):
- **Source**: `src/` at repository root
- **Tests**: `tests/unit/` and `tests/integration/`
- **Public**: `public/` for static assets
- **Config**: Root-level config files

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Initialize Node.js project with package.json in repository root
- [X] T002 [P] Install Vite 5.x as dev dependency via npm install -D vite
- [X] T003 [P] Install sql.js dependency via npm install sql.js
- [X] T004 [P] Install pinyin-pro dependency via npm install pinyin-pro
- [X] T005 [P] Install Vitest as dev dependency via npm install -D vitest
- [X] T006 [P] Create vite.config.js with server and build configuration
- [X] T007 [P] Create .env.example with VITE_LLM_PROVIDER, VITE_OPENAI_API_KEY, VITE_LLM_MODEL placeholders
- [X] T008 [P] Create .gitignore including node_modules/, dist/, .env
- [X] T009 Create public/index.html with UTF-8 charset and app container div
- [X] T010 [P] Create public/styles.css with CSS reset and global styles
- [X] T011 [P] Create src/main.js as app entry point with module imports
- [X] T012 Create directory structure: src/services/, src/ui/, src/utils/, src/db/
- [X] T013 [P] Create tests/unit/ and tests/integration/ directories
- [X] T014 [P] Download sql-wasm.wasm file to public/ directory
- [X] T015 [P] Configure package.json scripts: dev, build, test, preview

**Checkpoint**: Project structure ready, dependencies installed, dev server can start

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T016 Create src/db/schema.sql with generation_requests table definition
- [X] T017 [P] Create src/utils/validation.js with validateCriteria function for input validation
- [X] T018 [P] Create src/utils/filters.js with content filtering functions for offensive names
- [X] T019 Create src/services/DatabaseService.js with SQLite initialization logic
- [X] T020 Implement DatabaseService.initDatabase() method to load sql.js and create database
- [X] T021 [P] Implement DatabaseService.runSchema() method to execute schema.sql
- [X] T022 [P] Implement DatabaseService.persistToIndexedDB() method for database persistence
- [X] T023 [P] Implement DatabaseService.loadFromIndexedDB() method to restore database on startup
- [X] T024 Create src/services/LLMService.js with API integration base class
- [X] T025 Implement LLMService.constructor() to read API key and provider from env variables
- [X] T026 [P] Implement LLMService.buildPrompt(criteria) method for prompt construction
- [X] T027 [P] Implement LLMService.callAPI(prompt) method with fetch, timeout, and retry logic
- [X] T028 [P] Implement LLMService.parseResponse(apiResponse) to extract names from LLM output
- [X] T029 [P] Add error handling in LLMService with proper error codes (TIMEOUT, RATE_LIMIT, etc.)
- [ ] T030 Create tests/unit/utils/validation.test.js with test cases for valid and invalid criteria
- [ ] T031 [P] Create tests/unit/services/DatabaseService.test.js with initialization and persistence tests

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Basic Name Generation (Priority: P1) 🎯 MVP

**Goal**: Users can generate 5-10 Chinese name suggestions with simple criteria (gender, culture)

**Independent Test**: Enter "male, Chinese" → click generate → receive 5-10 names with pinyin in <5s

### Implementation for User Story 1

- [X] T032 [P] [US1] Add generated_names table to src/db/schema.sql with columns: id, request_id, native_script, romanization, etc.
- [X] T033 [P] [US1] Create src/utils/pinyin.js wrapper around pinyin-pro library for romanization
- [X] T034 [US1] Create src/services/NameGeneratorService.js as orchestration layer
- [X] T035 [US1] Implement NameGeneratorService.generateNames(criteria) method orchestrating LLM call and database save
- [X] T036 [US1] Implement NameGeneratorService.createGenerationRequest(criteria) to create request record in database
- [X] T037 [US1] Implement NameGeneratorService.saveGeneratedNames(requestId, names) to persist names to database
- [X] T038 [US1] Add duplicate name detection logic in NameGeneratorService to filter out repeated names in result set
- [X] T039 [P] [US1] Extend DatabaseService with saveGenerationRequest(request) method for P1 schema
- [X] T040 [P] [US1] Extend DatabaseService with saveNames(names) method for generated_names table
- [X] T041 [US1] Create src/ui/NameInputForm.js as UI component for criteria input
- [X] T042 [US1] Implement NameInputForm.render(container) to create gender and culture input fields in DOM
- [X] T043 [US1] Implement NameInputForm.getCriteria() to extract form values as NameCriteria object
- [X] T044 [US1] Implement NameInputForm.setLoading(boolean) to disable form during generation
- [X] T045 [US1] Add form validation in NameInputForm using validation.js before submission
- [X] T046 [US1] Create src/ui/NameDisplayList.js as UI component for displaying name results
- [X] T047 [US1] Implement NameDisplayList.render(container) to create empty results container in DOM
- [X] T048 [US1] Implement NameDisplayList.setNames(names) to display names with native script and romanization
- [X] T049 [US1] Implement NameDisplayList.setLoading(boolean) to show/hide loading spinner
- [X] T050 [US1] Implement NameDisplayList.showError(message) to display user-friendly error messages
- [X] T051 [US1] Add "Generate Again" button in NameDisplayList with click handler
- [X] T052 [US1] Wire components in src/main.js: initialize DatabaseService, create form and display instances
- [X] T053 [US1] Implement event handler in src/main.js for form submission calling NameGeneratorService
- [X] T054 [US1] Add CSS styles in public/styles.css for form layout (mobile-first, responsive)
- [X] T055 [US1] Add CSS styles for name display list (grid layout, Chinese font support)
- [X] T056 [US1] Add CSS styles for loading spinner and error messages
- [ ] T057 [P] [US1] Create tests/unit/services/NameGeneratorService.test.js with mock LLM responses
- [ ] T058 [P] [US1] Create tests/unit/utils/pinyin.test.js to verify romanization accuracy
- [ ] T059 [US1] Create tests/integration/basic-name-generation.test.js for end-to-end P1 flow
- [ ] T060 [US1] Test acceptance scenario: male + Chinese → 5-10 names appear
- [ ] T061 [US1] Test acceptance scenario: generation completes in <5 seconds
- [ ] T062 [US1] Test acceptance scenario: names include both Chinese characters and pinyin
- [ ] T063 [US1] Test acceptance scenario: "Generate Again" provides different names

**Checkpoint**: User Story 1 (P1 MVP) complete - users can generate basic Chinese names

---

## Phase 4: User Story 2 - Name Meaning & Context (Priority: P2)

**Goal**: Users can click names to view detailed character meanings and cultural significance

**Independent Test**: Generate names (P1) → click a name → see character-by-character meanings in Chinese/English

### Implementation for User Story 2

- [ ] T064 [P] [US2] Add name_meanings table to src/db/schema.sql with columns: id, name_id, character, position, meanings, etc.
- [ ] T065 [P] [US2] Create src/services/NameMeaningService.js for retrieving/generating meanings
- [ ] T066 [US2] Implement NameMeaningService.getMeanings(nameId, language) method
- [ ] T067 [US2] Implement NameMeaningService.fetchFromDatabase(nameId) to check for cached meanings
- [ ] T068 [US2] Implement NameMeaningService.generateFromLLM(name, language) to call LLM for meanings if not cached
- [ ] T069 [US2] Implement NameMeaningService.saveMeanings(nameId, meanings) to cache meanings in database
- [ ] T070 [US2] Extend LLMService with buildMeaningPrompt(name, language) for meaning generation prompts
- [ ] T071 [P] [US2] Extend DatabaseService with saveMeanings(nameId, meanings) method for name_meanings table
- [ ] T072 [P] [US2] Extend DatabaseService with getMeanings(nameId) query method
- [ ] T073 [US2] Create src/ui/NameDetailModal.js as modal component for displaying meanings
- [ ] T074 [US2] Implement NameDetailModal.show(nameId, meanings, language) to display modal with character breakdowns
- [ ] T075 [US2] Implement NameDetailModal.hide() to close modal
- [ ] T076 [US2] Implement NameDetailModal.setLanguage(language) to switch between Chinese and English
- [ ] T077 [US2] Add language toggle button in NameDetailModal UI (Chinese ⇄ English)
- [ ] T078 [US2] Add click event listeners to name items in NameDisplayList to open modal
- [ ] T079 [US2] Wire NameDetailModal in src/main.js and connect to NameMeaningService
- [ ] T080 [US2] Add CSS styles in public/styles.css for modal overlay and content
- [ ] T081 [US2] Add CSS styles for character meaning cards with stroke count and tone display
- [ ] T082 [US2] Add CSS styles for language toggle button and cultural connotations section
- [ ] T083 [P] [US2] Create tests/unit/services/NameMeaningService.test.js with caching logic tests
- [ ] T084 [US2] Create tests/integration/name-meanings.test.js for P2 flow
- [ ] T085 [US2] Test acceptance scenario: click name → detailed meanings appear
- [ ] T086 [US2] Test acceptance scenario: meanings include cultural connotations and traditional associations
- [ ] T087 [US2] Test acceptance scenario: language toggle switches between Chinese and English

**Checkpoint**: User Story 2 (P2) complete - users can view detailed name meanings

---

## Phase 5: User Story 3 - Advanced Filtering & Preferences (Priority: P3)

**Goal**: Users can filter names by stroke count, excluded characters, tone patterns, and style preferences

**Independent Test**: Set stroke count 13-15 → exclude "死" → generate → all results meet criteria

### Implementation for User Story 3

- [ ] T088 [P] [US3] Extend NameCriteria validation in src/utils/validation.js for P3 fields (strokeCountMin, strokeCountMax, etc.)
- [ ] T089 [US3] Extend NameInputForm.render() to add advanced filter section with collapsible toggle
- [ ] T090 [US3] Add stroke count range inputs (min/max) in NameInputForm advanced section
- [ ] T091 [US3] Add excluded characters textarea in NameInputForm advanced section
- [ ] T092 [US3] Add tone pattern dropdown in NameInputForm (varied, ascending, descending)
- [ ] T093 [US3] Add style preference radio buttons in NameInputForm (modern, traditional)
- [ ] T094 [US3] Update NameInputForm.getCriteria() to include P3 advanced filter values
- [ ] T095 [US3] Extend LLMService.buildPrompt() to include advanced filters in prompt engineering
- [ ] T096 [US3] Create src/utils/validators.js with post-generation validation functions
- [ ] T097 [US3] Implement validateStrokeCount(name, min, max) function using character stroke data
- [ ] T098 [US3] Implement validateExcludedCharacters(name, excludedChars) function
- [ ] T099 [US3] Implement validateTonePattern(name, pattern) function using pinyin tone analysis
- [ ] T100 [US3] Add post-generation filtering in NameGeneratorService to validate results meet criteria
- [ ] T101 [US3] Implement retry logic in NameGeneratorService if insufficient valid names (re-call LLM)
- [ ] T102 [US3] Add CSS styles in public/styles.css for advanced filter section (collapsed/expanded states)
- [ ] T103 [US3] Add CSS styles for stroke count inputs, excluded characters textarea, and dropdowns
- [ ] T104 [US3] Add JavaScript for collapsible advanced filters toggle animation
- [ ] T105 [P] [US3] Create tests/unit/utils/validators.test.js for stroke count, excluded chars, and tone validation
- [ ] T106 [US3] Create tests/integration/advanced-filtering.test.js for P3 end-to-end flow
- [ ] T107 [US3] Test acceptance scenario: stroke count filter → all results meet criterion
- [ ] T108 [US3] Test acceptance scenario: excluded characters → no results contain those characters
- [ ] T109 [US3] Test acceptance scenario: tone pattern filter → names follow pattern
- [ ] T110 [US3] Test acceptance scenario: modern vs traditional style → appropriate character selections

**Checkpoint**: User Story 3 (P3) complete - users can apply advanced filters

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final refinements, performance optimization, and production readiness

- [ ] T111 [P] Add comprehensive error messages in src/utils/errorMessages.js for all error codes
- [ ] T112 [P] Implement request debouncing in NameInputForm to prevent rapid-fire clicks
- [ ] T113 [P] Add database cleanup logic in DatabaseService to keep only last 100 requests
- [ ] T114 [P] Implement response caching in LLMService to avoid duplicate API calls for same criteria
- [ ] T115 [P] Add IndexedDB quota monitoring and user warning when approaching limits
- [ ] T116 [P] Optimize Chinese font loading with web-safe font stack and font-display: swap
- [ ] T117 [P] Add accessibility attributes (ARIA labels) to all interactive elements
- [ ] T118 [P] Test keyboard navigation for all interactive components
- [ ] T119 [P] Add meta tags in public/index.html for mobile viewport and SEO
- [ ] T120 [P] Implement error boundary for uncaught exceptions with user-friendly fallback UI
- [ ] T121 [P] Add loading state persistence across page refreshes (restore in-progress generation)
- [ ] T122 [P] Optimize production build with code splitting for P2/P3 features (dynamic imports)
- [ ] T123 [P] Add analytics tracking for generation attempts, success rate, and user flow
- [ ] T124 [P] Create README.md with setup instructions, API key configuration, and usage guide
- [ ] T125 [P] Add JSDoc comments to all public methods in services and UI components
- [ ] T126 Test cross-browser compatibility (Chrome, Firefox, Safari, Edge)
- [ ] T127 Test mobile responsiveness on various screen sizes (320px to 1920px)
- [ ] T128 Performance audit with Lighthouse (target: >90 performance score)
- [ ] T129 [P] Create deployment guide in docs/DEPLOYMENT.md for static hosting platforms
- [ ] T130 [P] Configure production environment variables and security best practices documentation

**Checkpoint**: Application is production-ready with polish and optimizations

---

## Dependencies (User Story Completion Order)

```
Phase 1 (Setup) → Phase 2 (Foundation)
                         ↓
                    Phase 3 (US1/P1) ← MVP Checkpoint
                         ↓
                    Phase 4 (US2/P2)
                         ↓
                    Phase 5 (US3/P3)
                         ↓
                    Phase 6 (Polish)
```

**User Story Dependencies**:
- **US1 (P1)**: No dependencies - can be implemented independently after foundation
- **US2 (P2)**: Depends on US1 for name generation, but P1 works without P2
- **US3 (P3)**: Depends on US1 for base generation, but P1 works without P3

**Key Insight**: US2 and US3 can be implemented in parallel after US1 is complete

---

## Parallel Execution Opportunities

### After Foundation (Phase 2):
Can run in parallel:
- US1 service layer (T034-T040)
- US1 UI components (T041-T051)
- US1 tests (T057-T058)

### After US1 Complete:
Can run in parallel:
- US2 implementation (T064-T087)
- US3 implementation (T088-T110)
- Polish tasks (T111-T130)

### Within Each Story:
Tasks marked `[P]` can run in parallel with other `[P]` tasks in same phase

---

## Implementation Strategy

### MVP-First Approach

**Phase 1-3 (US1) = Minimum Viable Product**
- Implement only T001-T063
- Deploy and validate with real users
- Gather feedback before building P2/P3

**Incremental Enhancement**
- Add US2 (meanings) based on user demand
- Add US3 (advanced filters) for power users
- Polish features can be added continuously

**Independent Delivery**
- Each user story delivers standalone value
- No user story blocks another from being released
- Features can be turned on/off with feature flags

---

## Task Summary

**Total Tasks**: 130

**By Phase**:
- Setup: 15 tasks
- Foundational: 16 tasks
- US1 (P1 MVP): 32 tasks
- US2 (P2): 24 tasks
- US3 (P3): 23 tasks
- Polish: 20 tasks

**By User Story**:
- US1: 32 tasks (T032-T063) - **MVP SCOPE**
- US2: 24 tasks (T064-T087)
- US3: 23 tasks (T088-T110)

**Parallel Opportunities**: 68 tasks marked `[P]` can run in parallel

**Independent Test Criteria**:
- US1: Generate names with basic criteria → receive 5-10 results with pinyin
- US2: Click name → view character meanings in Chinese/English
- US3: Apply filters → all results meet filter criteria

**Suggested MVP Scope**: Phase 1-3 (T001-T063) = 63 tasks for functional MVP

---

## Format Validation

✅ All tasks follow required format: `- [ ] [ID] [P?] [Story?] Description with file path`
✅ Task IDs sequential: T001-T130
✅ Story labels present for US1-US3 tasks: [US1], [US2], [US3]
✅ Parallel markers present where applicable: [P]
✅ File paths included in task descriptions
✅ Phases clearly separated with checkpoints

**Next Step**: Begin implementation with `/speckit.implement` or manually execute tasks T001-T063 for MVP
