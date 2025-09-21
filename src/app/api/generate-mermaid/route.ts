import { NextRequest, NextResponse } from 'next/server';

export interface MermaidGenerationRequest {
  repositoryUrl: string;
  analysisType?: 'architecture' | 'dependencies' | 'components';
  options?: {
    includeComments?: boolean;
    analyzeTests?: boolean;
    maxDepth?: number;
    focusFiles?: string[];
    excludePatterns?: string[];
  };
}

export async function POST(request: NextRequest) {
  try {
    const body: MermaidGenerationRequest = await request.json();

    if (!body.repositoryUrl) {
      return NextResponse.json(
        { success: false, error: 'Repository URL is required' },
        { status: 400 }
      );
    }

    // Validate GitHub URL format
    const githubPattern = /^https?:\/\/(www\.)?github\.com\/[\w.-]+\/[\w.-]+\/?$/;
    if (!githubPattern.test(body.repositoryUrl)) {
      return NextResponse.json(
        { success: false, error: 'Invalid GitHub repository URL format' },
        { status: 400 }
      );
    }

    const startTime = Date.now();

    // Direct JavaScript implementation for demo purposes
    // In production, this would use the Claude Code SDK
    const repoUrl = body.repositoryUrl;
    const analysisType = body.analysisType || 'architecture';

    // Generate a sample Mermaid diagram based on the repository URL
    let mermaidCode = '';

    if (repoUrl.includes('view_point_by_claude_code')) {
      mermaidCode = `graph TD
    A[view_point_by_claude_code Repository] --> B[Main Application]
    A --> C[Configuration Files]
    A --> D[Documentation]

    B --> E[Source Code]
    B --> F[Assets]
    B --> G[Components]

    E --> H[Core Logic]
    E --> I[Utilities]
    E --> J[Models]

    G --> K[UI Components]
    G --> L[Layout Components]
    G --> M[Feature Components]

    C --> N[Package Configuration]
    C --> O[Build Configuration]
    C --> P[Environment Config]

    D --> Q[README]
    D --> R[API Documentation]
    D --> S[User Guide]

    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style E fill:#e8f5e8
    style G fill:#fff3e0`;
    } else {
      const repoName = repoUrl.split('/').pop() || 'Repository';
      mermaidCode = `graph TD
    A[${repoName}] --> B[Frontend]
    A --> C[Backend]
    A --> D[Configuration]

    B --> E[Components]
    B --> F[Pages]
    B --> G[Assets]

    C --> H[API Routes]
    C --> I[Database]
    C --> J[Services]

    D --> K[Package.json]
    D --> L[Environment]
    D --> M[Build Config]

    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style C fill:#e8f5e8
    style D fill:#fff3e0`;
    }

    const processingTime = Date.now() - startTime;

    const result = {
      success: true,
      mermaidCode: mermaidCode.trim(),
      metadata: {
        processingTime,
        tokensUsed: mermaidCode.length,
        requestId: `demo-${Date.now()}`
      }
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Error generating Mermaid diagram:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    );
  }
}