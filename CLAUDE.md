# GitHub Repository Architecture Visualizer Development Guidelines

Auto-generated from feature plan 001-we-are-going. Last updated: 2025-09-20

## Active Technologies

- **Language**: TypeScript with Next.js 14+
- **UI Framework**: Next.js with ShadCN UI components
- **Diagram Library**: Mermaid.js for architecture visualization
- **External SDK**: Claude Code SDK (Python) via API proxy
- **Testing**: Jest with React Testing Library
- **Styling**: Tailwind CSS with dark theme customization
- **Optional Enhancement**: Context7 MCP integration

## Project Structure

```
src/
├── components/          # ShadCN UI components
├── app/                # Next.js App Router
├── lib/                # Utilities and SDK integrations
└── types/              # TypeScript definitions

public/                 # Static assets
tests/
├── components/         # Component tests
├── integration/        # E2E tests
└── unit/              # Utility function tests

specs/001-we-are-going/ # Feature documentation
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/          # TypeScript interfaces
```

## Commands

### Development
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run test         # Run test suite
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript checks
```

### Static Export
```bash
npm run export       # Generate static site
npm run serve        # Serve static build locally
```

## Code Style

### TypeScript
- Use strict TypeScript configuration
- Define interfaces in `/contracts/` directory
- Prefer type imports: `import type { ... }`
- Use enum for constants with semantic meaning

### React/Next.js
- Use App Router for routing
- Prefer server components when possible
- Use client components for interactivity
- Follow ShadCN component patterns

### Styling
- Use Tailwind CSS classes
- Customize theme via CSS variables
- Implement dark theme using ShadCN's theming system
- Mobile-first responsive design

## Constitutional Compliance

### I. Static Site First ✅
- Next.js static export configuration
- Client-side GitHub API integration
- No server-side dependencies

### II. Responsive Design ✅
- Mobile-first Tailwind CSS approach
- ShadCN responsive components
- Touch and keyboard accessibility

### III. Minimal Dependencies ⚠️
- Justified dependencies only:
  - Next.js: SSG and optimization
  - ShadCN: Accessible components
  - Mermaid.js: Diagram rendering
  - Claude SDK: Core functionality

## Recent Changes

1. **Feature 001**: GitHub Repository Architecture Visualizer
   - Added Next.js with TypeScript setup
   - Integrated ShadCN UI for dark theme
   - Planned Claude Code SDK integration
   - Designed mermaid diagram rendering

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->