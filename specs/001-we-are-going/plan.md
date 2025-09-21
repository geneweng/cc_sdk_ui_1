# Implementation Plan: GitHub Repository Architecture Visualizer

**Branch**: `001-we-are-going` | **Date**: 2025-09-20 | **Spec**: [/Users/gweng/cc_sdk_ui_1/specs/001-we-are-going/spec.md]
**Input**: Feature specification from `/specs/001-we-are-going/spec.md`

## Summary
Build a one-page Next.js web application that accepts GitHub repository URLs and generates mermaid architecture diagrams using the Claude Code SDK. The app features a dark theme with modern UI components from ShadCN and provides visual insights into repository structure and component relationships.

## Technical Context
**Language/Version**: TypeScript with Next.js 14+
**Primary Dependencies**: Next.js, ShadCN UI, Claude Code SDK (Python), Mermaid.js, Context7 MCP
**Storage**: N/A (static site, no persistent storage)
**Testing**: Jest with React Testing Library
**Target Platform**: Web browsers (desktop and mobile)
**Project Type**: single - Next.js static site
**Performance Goals**: <3s initial load on 3G, <1s diagram generation, responsive across devices
**Constraints**: Static site deployment, client-side rendering preferred, minimal external dependencies
**Scale/Scope**: Single-user sessions, GitHub public repositories, real-time diagram generation

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. Static Site First - ✅ PASS
- Next.js with static export capability aligns with static site requirements
- Client-side GitHub API calls and diagram generation satisfy static deployment
- No server-side processing required beyond initial bundle generation

### II. Responsive Design - ✅ PASS
- ShadCN components provide responsive design patterns
- Mobile-first approach with Next.js and Tailwind CSS
- Touch and keyboard interactions supported through web standards

### III. Minimal Dependencies - ⚠️ NEEDS JUSTIFICATION
- Next.js: Justified for React SSG, routing, and optimization features
- ShadCN: Justified for accessible, customizable UI components
- Claude Code SDK: Core requirement for repository analysis
- Mermaid.js: Essential for diagram rendering, no reasonable in-house alternative
- Context7 MCP: Optional enhancement for Claude Code SDK integration

## Project Structure

### Documentation (this feature)
```
specs/001-we-are-going/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
# Next.js Single Project Structure
src/
├── components/          # ShadCN UI components
├── app/                # Next.js App Router
├── lib/                # Utilities and SDK integrations
└── types/              # TypeScript definitions

public/                 # Static assets
├── favicon.ico
└── images/

tests/
├── components/         # Component tests
├── integration/        # E2E tests
└── unit/              # Utility function tests

next.config.js         # Next.js configuration
tailwind.config.js     # Tailwind CSS configuration
```

**Structure Decision**: Single Next.js project with static export capability

## Phase 0: Outline & Research

### Research Tasks Identified:
1. Claude Code SDK Python integration patterns with Next.js frontend
2. Context7 MCP setup and configuration for repository analysis
3. ShadCN dark theme customization and modern color schemes
4. Mermaid.js diagram rendering optimization and styling
5. GitHub API rate limiting and public repository access patterns
6. Next.js static export with dynamic content generation
7. Performance optimization for large repository analysis

### Research Execution:

**Claude Code SDK Integration**:
- Decision: Use Next.js API routes to proxy Python SDK calls or integrate via WebAssembly if available
- Rationale: Maintains static site principle while enabling SDK functionality
- Alternatives considered: Server-side rendering (rejected for constitutional compliance)

**Context7 MCP Integration**:
- Decision: Optional enhancement, implement basic functionality first
- Rationale: Allows core feature to work without complex MCP setup
- Alternatives considered: Required dependency (rejected for complexity)

**ShadCN Dark Theme**:
- Decision: Customize ShadCN theme variables for modern dark color scheme
- Rationale: Leverages existing component library with built-in accessibility
- Alternatives considered: Custom CSS framework (rejected for maintenance burden)

**Mermaid.js Rendering**:
- Decision: Client-side rendering with dynamic theme support
- Rationale: Aligns with static site principle and provides interactive diagrams
- Alternatives considered: Server-side diagram generation (rejected for constitutional compliance)

**GitHub API Access**:
- Decision: Client-side GitHub API calls with rate limiting handling
- Rationale: Maintains static deployment while accessing public repositories
- Alternatives considered: Server-side proxy (rejected for static site requirement)

**Performance Optimization**:
- Decision: Code splitting, lazy loading, and progressive enhancement
- Rationale: Meets constitutional performance requirements
- Alternatives considered: Monolithic bundle (rejected for performance impact)

## Phase 1: Design & Contracts

### Data Model:
- **Repository**: URL, owner, name, metadata
- **AnalysisRequest**: repository info, options, status
- **DiagramData**: mermaid syntax, metadata, rendering options
- **UIState**: loading states, error messages, theme preferences

### API Contracts:
Since this is a client-side application, contracts are defined as TypeScript interfaces rather than REST endpoints:

```typescript
// Repository Analysis Contract
interface RepositoryAnalysisRequest {
  repositoryUrl: string;
  options?: AnalysisOptions;
}

interface AnalysisOptions {
  depth?: number;
  includeTests?: boolean;
  includeDocs?: boolean;
}

interface DiagramResponse {
  success: boolean;
  diagram?: string; // Mermaid syntax
  error?: string;
  metadata?: RepositoryMetadata;
}
```

### Integration Test Scenarios:
1. **URL Input Validation**: Test various GitHub URL formats
2. **Repository Analysis**: Test diagram generation for different repository types
3. **Error Handling**: Test invalid URLs, private repos, API failures
4. **Responsive Design**: Test layout across device sizes
5. **Theme Consistency**: Test dark theme application across components

### Quickstart Scenario:
1. User loads the application
2. User enters "https://github.com/facebook/react"
3. System validates URL and initiates analysis
4. System displays loading state with progress indication
5. System renders mermaid diagram showing React's architecture
6. User can interact with diagram (zoom, pan) and view details

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
- Setup: Next.js project initialization, ShadCN installation, configuration
- UI Components: Input form, diagram display, error handling, loading states
- Core Logic: GitHub URL validation, Claude SDK integration, mermaid rendering
- Testing: Component tests, integration tests, E2E scenarios
- Polish: Performance optimization, accessibility, deployment setup

**Ordering Strategy**:
- Project setup → Basic UI → Core functionality → Error handling → Testing → Optimization
- Parallel execution for independent components
- Sequential execution for dependent features

**Estimated Output**: 20-25 numbered, ordered tasks in tasks.md

## Complexity Tracking
*Constitutional violations requiring justification*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Multiple Dependencies | Next.js, ShadCN, Mermaid.js, Claude SDK required for core functionality | Custom implementations would significantly increase development time and reduce reliability |

## Progress Tracking

**Phase Status**:
- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [x] Phase 2: Task planning complete (/plan command - describe approach only)
- [ ] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS (with justified dependency complexity)
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved
- [x] Complexity deviations documented

---
*Based on Constitution v1.0.0 - See `/memory/constitution.md`*