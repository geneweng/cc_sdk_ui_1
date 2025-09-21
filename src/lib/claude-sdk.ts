/**
 * Claude Code SDK Integration
 * API wrapper for generating Mermaid architecture diagrams from GitHub repositories
 */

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

export interface MermaidGenerationResponse {
  success: boolean;
  mermaidCode?: string;
  error?: string;
  metadata?: {
    processingTime: number;
    tokensUsed: number;
    requestId: string;
  };
}

/**
 * Generate Mermaid architecture diagram from GitHub repository URL
 * Uses Claude Code SDK via Python backend proxy
 */
export async function generateMermaidFromRepo(
  request: MermaidGenerationRequest
): Promise<MermaidGenerationResponse> {
  try {
    const response = await fetch('/api/generate-mermaid/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Failed to generate Mermaid diagram:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Validate GitHub repository URL format
 */
export function validateGitHubUrl(url: string): boolean {
  const githubPattern = /^https?:\/\/(www\.)?github\.com\/[\w.-]+\/[\w.-]+\/?$/;
  return githubPattern.test(url);
}

/**
 * Extract owner and repo name from GitHub URL
 */
export function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
  const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/);
  if (!match) return null;

  return {
    owner: match[1],
    repo: match[2].replace(/\.git$/, ''), // Remove .git suffix if present
  };
}