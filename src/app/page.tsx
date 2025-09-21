"use client"

import * as React from "react"
import { RepositoryInput } from "@/components/repository-input"
import { LoadingIndicator } from "@/components/loading-indicator"
import { ErrorDisplay } from "@/components/error-display"
import { DiagramViewer } from "@/components/diagram-viewer"
import { createAnalysisRequest, analyzeRepository } from "@/lib/repository-analysis"
import { handleApiError } from "@/lib/error-handling"
import type { Repository, AnalysisProgress } from "@/types/repository"
import type { DiagramData } from "@/types/diagram"
import type { AppError } from "@/types/ui"
import { ErrorType } from "@/types/ui"

type AppState = "input" | "loading" | "success" | "error"

export default function HomePage() {
  const [state, setState] = React.useState<AppState>("input")
  const [repository, setRepository] = React.useState<Repository | null>(null)
  const [progress, setProgress] = React.useState<AnalysisProgress | null>(null)
  const [diagramData, setDiagramData] = React.useState<DiagramData | null>(null)
  const [error, setError] = React.useState<AppError | null>(null)

  const handleSubmit = async (url: string) => {
    try {
      setState("loading")
      setError(null)
      setProgress(null)

      // Parse URL to get repository info
      const urlObj = new URL(url.startsWith("http") ? url : `https://${url}`)
      const pathParts = urlObj.pathname.split("/").filter(Boolean)

      if (pathParts.length < 2) {
        throw new Error("Invalid repository URL")
      }

      const repo: Repository = {
        owner: pathParts[0],
        name: pathParts[1],
        branch: "main", // Will be determined during analysis
        url: urlObj.toString(),
        isPrivate: false, // Will be determined during analysis
      }

      setRepository(repo)

      // Create analysis request
      const request = createAnalysisRequest(repo, {
        depth: 2,
        includeTests: false,
        includeDocs: false,
        includeConfig: true,
        maxFiles: 100,
      })

      // Analyze repository with progress tracking
      const result = await analyzeRepository(request, (progressUpdate) => {
        setProgress(progressUpdate)
      })

      if (result.success && result.data) {
        setDiagramData(result.data)
        setState("success")
      } else {
        const appError = result.error ? handleApiError(result.error) : {
          type: ErrorType.Unknown,
          message: "Analysis failed",
          timestamp: new Date(),
          recoverable: true,
          actions: [],
        }
        setError(appError)
        setState("error")
      }
    } catch (err) {
      console.error("Analysis error:", err)
      const appError: AppError = {
        type: ErrorType.Analysis,
        message: "Failed to analyze repository",
        details: err instanceof Error ? err.message : "Unknown error",
        timestamp: new Date(),
        recoverable: true,
        actions: [],
      }
      setError(appError)
      setState("error")
    }
  }

  const handleReset = () => {
    setState("input")
    setRepository(null)
    setProgress(null)
    setDiagramData(null)
    setError(null)
  }

  const handleRetry = () => {
    if (repository) {
      const url = repository.url
      handleSubmit(url)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-foreground">
              GitHub Repository Visualizer
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Generate interactive architecture diagrams from any public GitHub repository.
              Analyze code structure, dependencies, and relationships automatically.
            </p>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {state === "input" && (
            <div className="space-y-8">
              <RepositoryInput
                onSubmit={handleSubmit}
                className="max-w-2xl mx-auto"
              />

              {/* Features section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
                <div className="text-center space-y-2">
                  <div className="h-12 w-12 mx-auto bg-primary/10 rounded-lg flex items-center justify-center">
                    <svg className="h-6 w-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-foreground">Automatic Analysis</h3>
                  <p className="text-sm text-muted-foreground">
                    Analyzes repository structure and generates architecture diagrams automatically
                  </p>
                </div>

                <div className="text-center space-y-2">
                  <div className="h-12 w-12 mx-auto bg-primary/10 rounded-lg flex items-center justify-center">
                    <svg className="h-6 w-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-foreground">Interactive Diagrams</h3>
                  <p className="text-sm text-muted-foreground">
                    Navigate through components and relationships with interactive visualizations
                  </p>
                </div>

                <div className="text-center space-y-2">
                  <div className="h-12 w-12 mx-auto bg-primary/10 rounded-lg flex items-center justify-center">
                    <svg className="h-6 w-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-foreground">Export & Share</h3>
                  <p className="text-sm text-muted-foreground">
                    Download diagrams as SVG or copy Mermaid syntax for documentation
                  </p>
                </div>
              </div>
            </div>
          )}

          {state === "loading" && (
            <LoadingIndicator
              progress={progress || undefined}
              className="max-w-2xl mx-auto"
            />
          )}

          {state === "error" && error && (
            <ErrorDisplay
              error={error}
              onRetry={handleRetry}
              onReset={handleReset}
              className="max-w-2xl mx-auto"
            />
          )}

          {state === "success" && diagramData && (
            <DiagramViewer
              diagramData={diagramData}
              onReset={handleReset}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-sm text-muted-foreground">
            <p>
              Built with Next.js, TypeScript, and Mermaid.js.{" "}
              <a
                href="https://github.com/anthropics/claude-code-sdk-python"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Powered by Claude Code SDK
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}