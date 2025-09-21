# Data Model: GitHub Repository Architecture Visualizer

## Core Entities

### Repository
Represents a GitHub repository to be analyzed.

**Fields**:
- `url`: string - Full GitHub repository URL
- `owner`: string - Repository owner username/organization
- `name`: string - Repository name
- `branch`: string - Target branch (default: main/master)
- `isPrivate`: boolean - Whether repository is private
- `language`: string - Primary programming language
- `size`: number - Repository size in KB
- `lastUpdated`: Date - Last commit timestamp

**Validation Rules**:
- URL must match GitHub repository pattern: `https://github.com/[owner]/[repo]`
- Owner and name must be non-empty strings
- Branch must exist in repository
- Private repositories require authentication

**State Transitions**:
- Unvalidated → Validating → Valid/Invalid
- Valid → Analyzing → Analyzed/Failed

### AnalysisRequest
Represents a request to analyze a repository's architecture.

**Fields**:
- `repository`: Repository - Target repository information
- `options`: AnalysisOptions - Analysis configuration
- `status`: AnalysisStatus - Current request status
- `createdAt`: Date - Request creation time
- `completedAt`: Date? - Request completion time
- `error`: string? - Error message if failed

**Relationships**:
- Belongs to one Repository
- Produces one DiagramData (if successful)

**State Transitions**:
- Created → Processing → Completed/Failed
- Failed → Retrying → Processing

### AnalysisOptions
Configuration options for repository analysis.

**Fields**:
- `depth`: number - Analysis depth level (1-3, default: 2)
- `includeTests`: boolean - Include test files in analysis
- `includeDocs`: boolean - Include documentation files
- `includeConfig`: boolean - Include configuration files
- `maxFiles`: number - Maximum files to analyze (default: 100)
- `focusAreas`: string[] - Specific directories to focus on

**Validation Rules**:
- Depth must be between 1 and 3
- MaxFiles must be between 10 and 500
- FocusAreas must be valid directory paths

### DiagramData
Contains the generated mermaid diagram and metadata.

**Fields**:
- `mermaidSyntax`: string - Mermaid diagram syntax
- `diagramType`: DiagramType - Type of diagram generated
- `nodes`: DiagramNode[] - Individual diagram components
- `relationships`: DiagramRelationship[] - Connections between nodes
- `metadata`: DiagramMetadata - Additional diagram information
- `renderOptions`: RenderOptions - Display configuration

**Validation Rules**:
- MermaidSyntax must be valid mermaid format
- Nodes array must not be empty
- Each relationship must reference valid nodes

### DiagramNode
Represents a component in the architecture diagram.

**Fields**:
- `id`: string - Unique node identifier
- `label`: string - Display name
- `type`: NodeType - Component type (service, module, class, etc.)
- `filePath`: string - Source file path
- `dependencies`: string[] - IDs of nodes this depends on
- `description`: string? - Optional component description

**Node Types**:
- `module` - Application modules
- `component` - React/UI components
- `service` - Business logic services
- `utility` - Utility functions
- `config` - Configuration files
- `external` - External dependencies

### DiagramRelationship
Represents connections between diagram nodes.

**Fields**:
- `from`: string - Source node ID
- `to`: string - Target node ID
- `type`: RelationshipType - Connection type
- `label`: string? - Optional relationship label
- `strength`: number - Relationship strength (1-5)

**Relationship Types**:
- `imports` - Module imports
- `extends` - Class inheritance
- `implements` - Interface implementation
- `uses` - Service usage
- `configures` - Configuration relationships

### UIState
Manages application user interface state.

**Fields**:
- `currentStep`: AppStep - Current application step
- `isLoading`: boolean - Loading state indicator
- `loadingMessage`: string? - Current loading message
- `error`: AppError? - Current error state
- `theme`: ThemeConfig - UI theme configuration
- `preferences`: UserPreferences - User preferences

**State Management**:
- Managed through React state and context
- Persisted to localStorage for preferences
- Reset on page refresh except preferences

### AppError
Represents application error states.

**Fields**:
- `type`: ErrorType - Category of error
- `message`: string - User-friendly error message
- `details`: string? - Technical error details
- `timestamp`: Date - When error occurred
- `recoverable`: boolean - Whether user can retry

**Error Types**:
- `validation` - Input validation errors
- `network` - API/network failures
- `analysis` - Repository analysis failures
- `rendering` - Diagram rendering errors
- `unknown` - Unexpected errors

## Data Flow

1. **Input Phase**: User provides Repository URL → Repository entity created
2. **Validation Phase**: Repository validated → AnalysisRequest created
3. **Analysis Phase**: Request processed → DiagramData generated
4. **Rendering Phase**: DiagramData rendered → User sees result
5. **Interaction Phase**: User interacts with diagram → UIState updates

## Persistence Strategy

- **Session Storage**: Current analysis session, temporary data
- **Local Storage**: User preferences, theme settings
- **No Backend**: Fully client-side, no server persistence
- **Cache Strategy**: In-memory caching of analysis results during session