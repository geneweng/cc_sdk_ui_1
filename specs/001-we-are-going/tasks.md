# Tasks: GitHub Repository Architecture Visualizer

**Input**: Design documents from `/specs/001-we-are-going/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `tests/` at repository root
- Next.js App Router structure with TypeScript

## Phase 3.1: Setup
- [x] T001 Create Next.js project structure with TypeScript and App Router configuration
- [x] T002 Initialize Next.js project with ShadCN UI, Mermaid.js, and Tailwind CSS dependencies
- [x] T003 [P] Configure ESLint, Prettier, and TypeScript strict mode
- [x] T004 [P] Setup Next.js static export configuration in next.config.js
- [x] T005 [P] Configure Tailwind CSS with dark theme variables

## Phase 3.2: Type Definitions (TDD Foundation) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These type definitions MUST be created first to enable type-safe testing**
- [x] T006 [P] Create Repository types in src/types/repository.ts from contracts/repository.ts
- [x] T007 [P] Create Diagram types in src/types/diagram.ts from contracts/diagram.ts
- [x] T008 [P] Create UI state types in src/types/ui.ts from contracts/ui.ts
- [x] T009 [P] Create API integration types in src/types/api.ts from contracts/api.ts

## Phase 3.3: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.4
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [x] T010 [P] URL validation test in tests/unit/url-validation.test.ts
- [x] T011 [P] Repository analysis service test in tests/unit/repository-analysis.test.ts
- [x] T012 [P] Diagram generation test in tests/unit/diagram-generation.test.ts
- [x] T013 [P] Error handling test in tests/unit/error-handling.test.ts
- [x] T014 [P] Integration test: URL input and validation in tests/integration/url-input.test.tsx
- [x] T015 [P] Integration test: Repository analysis flow in tests/integration/analysis-flow.test.tsx
- [x] T016 [P] Integration test: Diagram display and interaction in tests/integration/diagram-display.test.tsx
- [x] T017 [P] Integration test: Error scenarios and recovery in tests/integration/error-scenarios.test.tsx

## Phase 3.4: Core Implementation (ONLY after tests are failing)
- [ ] T018 [P] GitHub URL validation utility in src/lib/url-validation.ts
- [ ] T019 [P] GitHub API client with rate limiting in src/lib/github-api.ts
- [ ] T020 [P] Repository analysis service in src/lib/repository-analysis.ts
- [ ] T021 [P] Diagram generation service in src/lib/diagram-generation.ts
- [ ] T022 [P] Error handling utilities in src/lib/error-handling.ts
- [ ] T023 Repository input component in src/components/repository-input.tsx
- [ ] T024 Loading indicator component in src/components/loading-indicator.tsx
- [ ] T025 Error display component in src/components/error-display.tsx
- [ ] T026 Diagram viewer component in src/components/diagram-viewer.tsx
- [ ] T027 Main page layout in src/app/page.tsx
- [ ] T028 Global layout with theme provider in src/app/layout.tsx

## Phase 3.5: Integration & Features
- [ ] T029 Theme configuration and ShadCN dark theme setup in src/lib/theme.ts
- [ ] T030 Mermaid.js integration with dynamic theming in src/lib/mermaid-config.ts
- [ ] T031 Local storage utilities for preferences in src/lib/storage.ts
- [ ] T032 Context providers for UI state management in src/components/providers.tsx
- [ ] T033 Responsive design implementation across all components
- [ ] T034 Accessibility improvements (ARIA labels, keyboard navigation)
- [ ] T035 Performance optimizations (code splitting, lazy loading)

## Phase 3.6: Polish & Validation
- [ ] T036 [P] Component unit tests in tests/components/
- [ ] T037 [P] Service unit tests in tests/unit/services/
- [ ] T038 [P] End-to-end test scenarios in tests/e2e/quickstart.test.ts
- [ ] T039 Performance testing and optimization verification
- [ ] T040 [P] Cross-browser compatibility testing
- [ ] T041 [P] Accessibility compliance testing (WCAG 2.1 AA)
- [ ] T042 Static export build verification
- [ ] T043 Bundle size analysis and optimization
- [ ] T044 Deploy to static hosting and verify functionality

## Dependencies

### Setup Dependencies
- T001 → T002 → T003, T004, T005
- T006, T007, T008, T009 (types) must complete before any implementation

### Test-First Dependencies
- Types (T006-T009) → Tests (T010-T017) → Implementation (T018-T028)
- T010-T017 MUST fail before implementing T018-T028

### Implementation Dependencies
- T018 (URL validation) → T023 (Repository input)
- T019 (GitHub API) → T020 (Repository analysis)
- T020 (Repository analysis) → T021 (Diagram generation)
- T021 (Diagram generation) → T026 (Diagram viewer)
- T022 (Error handling) → T025 (Error display)
- T023, T024, T025, T026 → T027 (Main page)
- T027 → T028 (Global layout)

### Integration Dependencies
- T028 → T029, T030, T031, T032
- T032 → T033, T034, T035

### Polish Dependencies
- All implementation (T018-T035) → Polish (T036-T044)

## Parallel Execution Examples

### Phase 3.2: Type Definitions (All Parallel)
```
Task: "Create Repository types in src/types/repository.ts from contracts/repository.ts"
Task: "Create Diagram types in src/types/diagram.ts from contracts/diagram.ts"
Task: "Create UI state types in src/types/ui.ts from contracts/ui.ts"
Task: "Create API integration types in src/types/api.ts from contracts/api.ts"
```

### Phase 3.3: Test Creation (All Parallel)
```
Task: "URL validation test in tests/unit/url-validation.test.ts"
Task: "Repository analysis service test in tests/unit/repository-analysis.test.ts"
Task: "Diagram generation test in tests/unit/diagram-generation.test.ts"
Task: "Error handling test in tests/unit/error-handling.test.ts"
Task: "Integration test: URL input and validation in tests/integration/url-input.test.tsx"
```

### Phase 3.4: Core Services (Parallel where independent)
```
Task: "GitHub URL validation utility in src/lib/url-validation.ts"
Task: "GitHub API client with rate limiting in src/lib/github-api.ts"
Task: "Error handling utilities in src/lib/error-handling.ts"
```

### Phase 3.6: Testing & Validation (Parallel where possible)
```
Task: "Component unit tests in tests/components/"
Task: "Service unit tests in tests/unit/services/"
Task: "Cross-browser compatibility testing"
Task: "Accessibility compliance testing (WCAG 2.1 AA)"
```

## Validation Checklist
*GATE: Verified before task execution*

- [x] All contracts have corresponding type definitions (T006-T009)
- [x] All entities have implementation tasks (Repository→T018-T020, Diagram→T021,T026, UI→T023-T025,T027-T028)
- [x] All tests come before implementation (T010-T017 → T018-T028)
- [x] Parallel tasks truly independent (different files, no shared dependencies)
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task
- [x] TDD workflow enforced (Types → Tests → Implementation)
- [x] Constitutional compliance verified (static site, responsive, minimal deps)

## Notes
- [P] tasks = different files, no dependencies between them
- Verify tests fail before implementing corresponding functionality
- Commit after each completed task
- Follow Next.js App Router conventions
- Maintain TypeScript strict mode compliance
- Ensure ShadCN dark theme consistency across all components
- Test on multiple browsers and devices throughout development