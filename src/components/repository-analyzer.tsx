'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, GitBranch, AlertCircle } from 'lucide-react';
import { MermaidDiagram } from './mermaid-diagram';
import { generateMermaidFromRepo, validateGitHubUrl, parseGitHubUrl } from '@/lib/claude-sdk';
import type { MermaidGenerationResponse } from '@/lib/claude-sdk';

export function RepositoryAnalyzer() {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<MermaidGenerationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!url.trim()) {
      setError('Please enter a GitHub repository URL');
      return;
    }

    if (!validateGitHubUrl(url)) {
      setError('Please enter a valid GitHub repository URL (e.g., https://github.com/owner/repo)');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await generateMermaidFromRepo({
        repositoryUrl: url.trim(),
        analysisType: 'architecture',
        options: {
          includeComments: false,
          analyzeTests: false,
          maxDepth: 3
        }
      });

      setResult(response);

      if (!response.success) {
        setError(response.error || 'Failed to generate diagram');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const parseInfo = url ? parseGitHubUrl(url) : null;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="h-5 w-5" />
            GitHub Repository Architecture Visualizer
          </CardTitle>
          <CardDescription>
            Generate Mermaid architecture diagrams from GitHub repositories using Claude Code SDK
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="repo-url" className="text-sm font-medium">
                Repository URL
              </label>
              <Input
                id="repo-url"
                type="url"
                placeholder="https://github.com/owner/repository"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={isLoading}
              />
              {parseInfo && (
                <p className="text-xs text-muted-foreground">
                  Repository: <code className="bg-muted px-1 rounded">{parseInfo.owner}/{parseInfo.repo}</code>
                </p>
              )}
            </div>

            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing Repository...
                </>
              ) : (
                'Generate Architecture Diagram'
              )}
            </Button>
          </form>

          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {result && result.success && result.mermaidCode && (
        <Card>
          <CardHeader>
            <CardTitle>Architecture Diagram</CardTitle>
            <CardDescription>
              Generated architecture visualization for {parseInfo?.owner}/{parseInfo?.repo}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-white rounded-lg border p-4 overflow-auto">
              <MermaidDiagram
                code={result.mermaidCode}
                id={`diagram-${parseInfo?.owner}-${parseInfo?.repo}`}
              />
            </div>

            {result.metadata && (
              <div className="mt-4 text-xs text-muted-foreground space-y-1">
                <p>Processing time: {result.metadata.processingTime}ms</p>
                <p>Tokens used: {result.metadata.tokensUsed}</p>
                <p>Request ID: {result.metadata.requestId}</p>
              </div>
            )}

            <details className="mt-4">
              <summary className="cursor-pointer text-sm font-medium">View Mermaid Code</summary>
              <pre className="mt-2 p-2 bg-muted rounded text-xs overflow-auto">
                {result.mermaidCode}
              </pre>
            </details>
          </CardContent>
        </Card>
      )}
    </div>
  );
}