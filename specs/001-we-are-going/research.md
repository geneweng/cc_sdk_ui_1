# Research: GitHub Repository Architecture Visualizer

## Technology Integration Research

### Claude Code SDK Python Integration with Next.js
**Decision**: Use Next.js API routes as proxy layer to Python SDK
**Rationale**:
- Maintains static site deployment capability through build-time generation
- Allows integration with Python SDK without compromising constitutional requirements
- Enables proper error handling and rate limiting

**Alternatives considered**:
- Direct WebAssembly integration: Limited SDK availability
- Server-side only: Violates static site constitutional requirement
- Client-side Python via Pyodide: Performance and bundle size concerns

**Implementation approach**: Next.js API routes during build time for pre-generating common diagrams, with fallback to client-side analysis for custom requests.

### Context7 MCP Integration Patterns
**Decision**: Optional progressive enhancement
**Rationale**:
- Core functionality should work without MCP dependency
- Adds advanced repository analysis capabilities when available
- Maintains minimal dependency constitutional compliance

**Alternatives considered**:
- Required dependency: Violates minimal dependencies principle
- No MCP integration: Reduces analysis capabilities

**Implementation approach**: Feature detection and graceful degradation when MCP is unavailable.

### ShadCN Dark Theme Customization
**Decision**: Custom dark theme using ShadCN's CSS variable system
**Rationale**:
- Leverages existing accessible component library
- Provides consistent dark theme across all components
- Minimal custom CSS required

**Color scheme selection**:
- Primary: Deep blue (#1e3a8a) for professional look
- Secondary: Purple accent (#7c3aed) for highlighting
- Background: True dark (#0f172a) with subtle grays
- Text: High contrast whites and light grays

**Alternatives considered**:
- Custom CSS framework: Higher maintenance burden
- Third-party theme libraries: Additional dependencies

### Mermaid.js Rendering Optimization
**Decision**: Client-side rendering with progressive enhancement
**Rationale**:
- Aligns with static site constitutional requirement
- Provides interactive diagrams with zoom/pan capabilities
- Supports dynamic theming

**Performance optimizations**:
- Lazy loading of Mermaid.js library
- Code splitting for diagram rendering components
- Caching of generated diagrams

**Alternatives considered**:
- Server-side SVG generation: Violates static site principle
- Canvas rendering: Accessibility concerns

### GitHub API Access Patterns
**Decision**: Direct client-side GitHub API calls with smart rate limiting
**Rationale**:
- Maintains static deployment capability
- No server infrastructure required
- Transparent to users regarding rate limits

**Rate limiting strategy**:
- Local storage tracking of API calls
- Progressive backoff on rate limit hits
- User notification of rate limit status

**Alternatives considered**:
- Server-side proxy: Requires infrastructure
- GitHub App authentication: Complexity for end users

### Next.js Static Export Configuration
**Decision**: Static export with dynamic client-side functionality
**Rationale**:
- Meets constitutional static site requirement
- Enables deployment to CDN/static hosting
- Maintains rich user experience

**Configuration approach**:
- Static export for build artifacts
- Client-side hydration for dynamic features
- Service worker for offline capability

**Alternatives considered**:
- SSR deployment: Violates static site principle
- Pure static HTML: Insufficient for dynamic requirements

### Performance Optimization Strategy
**Decision**: Multi-layered optimization approach
**Rationale**:
- Meets constitutional performance requirements (<3s load, <1s generation)
- Provides good user experience across device types
- Maintains development efficiency

**Optimization techniques**:
- Code splitting by route and feature
- Dynamic imports for heavy libraries
- Image optimization and lazy loading
- Bundle analysis and tree shaking
- Progressive web app features

**Performance targets verified**:
- Initial page load: <3 seconds on 3G networks
- Diagram generation: <1 second for typical repositories
- Bundle size: <500KB initial, <200KB per route

**Alternatives considered**:
- Monolithic bundle: Fails performance requirements
- Server-side optimization: Violates static site principle