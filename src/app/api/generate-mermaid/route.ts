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

    // Real Claude Code SDK implementation
    const repoUrl = body.repositoryUrl;
    const analysisType = body.analysisType || 'architecture';

    try {
      // Execute Python script with Claude Code SDK
      const { spawn } = await import('child_process');
      const path = await import('path');

      const scriptPath = path.join(process.cwd(), 'scripts', 'generate_mermaid.py');
      const virtualEnvPath = path.join(process.cwd(), 'claude_sdk_env', 'bin', 'python');

      const result = await new Promise<any>((resolve, reject) => {
        const pythonProcess = spawn(virtualEnvPath, [scriptPath, repoUrl, analysisType], {
          stdio: ['pipe', 'pipe', 'pipe']
        });

        let stdout = '';
        let stderr = '';

        pythonProcess.stdout.on('data', (data) => {
          stdout += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
          stderr += data.toString();
        });

        pythonProcess.on('close', (code) => {
          if (code !== 0) {
            reject(new Error(`Python process exited with code ${code}: ${stderr}`));
            return;
          }

          try {
            const pythonResult = JSON.parse(stdout.trim());
            const processingTime = Date.now() - startTime;

            // Update metadata with actual processing time
            if (pythonResult.metadata) {
              pythonResult.metadata.processingTime = processingTime;
            }

            resolve(pythonResult);
          } catch (parseError) {
            reject(new Error(`Failed to parse Python output: ${parseError}. Output: ${stdout}`));
          }
        });

        pythonProcess.on('error', (error) => {
          reject(new Error(`Failed to spawn Python process: ${error.message}`));
        });

        // Set timeout for the process
        setTimeout(() => {
          pythonProcess.kill();
          reject(new Error('Python process timed out after 30 seconds'));
        }, 30000);
      });

      if (!result.success) {
        return NextResponse.json(result, { status: 500 });
      }

      return NextResponse.json(result);

    } catch (error) {
      console.error('Error executing Claude Code SDK:', error);

      // Fallback to simulated response if Claude SDK fails
      const repoName = repoUrl.split('/').pop() || 'Repository';
      const fallbackMermaidCode = `graph TD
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

      const processingTime = Date.now() - startTime;

      const result = {
        success: true,
        mermaidCode: fallbackMermaidCode.trim(),
        metadata: {
          processingTime,
          tokensUsed: fallbackMermaidCode.length,
          requestId: `fallback-${Date.now()}`,
          fallback: true,
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      };

      return NextResponse.json(result);
    }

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