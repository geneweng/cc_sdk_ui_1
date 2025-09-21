"use client"

import * as React from "react"
import type { AnalysisProgress } from "@/types/repository"

interface LoadingIndicatorProps {
  progress?: AnalysisProgress
  className?: string
}

export function LoadingIndicator({ progress, className = "" }: LoadingIndicatorProps) {
  const percentage = progress?.percentage || 0

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Main loading animation */}
      <div className="flex flex-col items-center space-y-4">
        <div className="relative">
          <div className="h-16 w-16 rounded-full border-4 border-muted animate-spin border-t-primary" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-medium text-muted-foreground">
              {Math.round(percentage)}%
            </span>
          </div>
        </div>

        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold text-foreground">
            Analyzing Repository
          </h3>
          {progress?.phase && (
            <p className="text-sm text-muted-foreground">
              {progress.phase}
            </p>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Progress</span>
          <span>{Math.round(percentage)}%</span>
        </div>
        <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300 ease-out"
            style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
          />
        </div>
      </div>

      {/* File processing info */}
      {progress && (progress.filesProcessed !== undefined || progress.totalFiles !== undefined) && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Files processed</span>
            <span className="text-foreground">
              {progress.filesProcessed || 0} / {progress.totalFiles || 0}
            </span>
          </div>

          {progress.currentFile && (
            <div className="text-xs text-muted-foreground truncate">
              <span className="font-medium">Current: </span>
              {progress.currentFile}
            </div>
          )}
        </div>
      )}

      {/* Phases indicator */}
      <div className="grid grid-cols-4 gap-2 text-xs">
        {[
          { label: "Validate", phase: "Validating" },
          { label: "Fetch", phase: "Fetching" },
          { label: "Process", phase: "Processing" },
          { label: "Generate", phase: "Generating" },
        ].map((step, index) => {
          const isActive = progress?.phase?.toLowerCase().includes(step.phase.toLowerCase())
          const isComplete = percentage > (index + 1) * 25

          return (
            <div
              key={step.label}
              className={`
                flex flex-col items-center space-y-1 p-2 rounded
                ${isActive
                  ? "bg-primary/10 text-primary"
                  : isComplete
                    ? "bg-green-500/10 text-green-600 dark:text-green-400"
                    : "text-muted-foreground"
                }
              `}
            >
              <div
                className={`
                  h-2 w-2 rounded-full
                  ${isActive
                    ? "bg-primary animate-pulse"
                    : isComplete
                      ? "bg-green-500"
                      : "bg-muted"
                  }
                `}
              />
              <span>{step.label}</span>
            </div>
          )
        })}
      </div>

      {/* Tips while loading */}
      <div className="bg-muted/50 rounded-lg p-4 space-y-2">
        <h4 className="text-sm font-medium text-foreground">
          What we&apos;re doing:
        </h4>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>• Fetching repository structure from GitHub</li>
          <li>• Analyzing file relationships and dependencies</li>
          <li>• Generating architecture diagram</li>
          <li>• Optimizing visualization layout</li>
        </ul>
      </div>
    </div>
  )
}