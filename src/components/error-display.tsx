"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { formatErrorMessage, getErrorSuggestion } from "@/lib/error-handling"
import type { AppError } from "@/types/ui"

interface ErrorDisplayProps {
  error: AppError
  onRetry?: () => void
  onReset?: () => void
  className?: string
}

export function ErrorDisplay({ error, onRetry, onReset, className = "" }: ErrorDisplayProps) {
  const formattedMessage = formatErrorMessage(error)
  const suggestion = getErrorSuggestion(error)

  const getErrorIcon = () => {
    switch (error.type) {
      case "network":
        return (
          <svg className="h-12 w-12 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        )
      case "validation":
        return (
          <svg className="h-12 w-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )
      case "rateLimit":
        return (
          <svg className="h-12 w-12 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )
      case "analysis":
        return (
          <svg className="h-12 w-12 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        )
      case "rendering":
        return (
          <svg className="h-12 w-12 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        )
      default:
        return (
          <svg className="h-12 w-12 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        )
    }
  }

  return (
    <div className={`space-y-6 text-center ${className}`}>
      {/* Error icon */}
      <div className="flex justify-center">
        {getErrorIcon()}
      </div>

      {/* Error content */}
      <div className="space-y-3">
        <h3 className="text-xl font-semibold text-foreground">
          {error.type === "network" && "Connection Issue"}
          {error.type === "validation" && "Invalid Input"}
          {error.type === "rateLimit" && "Rate Limit Reached"}
          {error.type === "analysis" && "Analysis Failed"}
          {error.type === "rendering" && "Display Error"}
          {error.type === "unknown" && "Something Went Wrong"}
        </h3>

        <div className="space-y-2">
          <p className="text-foreground">{formattedMessage}</p>
          <p className="text-sm text-muted-foreground">{suggestion}</p>
        </div>

        {error.details && error.details !== error.message && (
          <details className="text-left">
            <summary className="text-sm text-muted-foreground cursor-pointer hover:text-foreground transition-colors">
              Technical details
            </summary>
            <div className="mt-2 p-3 bg-muted rounded text-xs text-muted-foreground font-mono">
              {error.details}
            </div>
          </details>
        )}
      </div>

      {/* Error actions */}
      <div className="flex flex-col sm:flex-row justify-center gap-3">
        {error.recoverable && onRetry && (
          <Button onClick={onRetry} variant="default">
            Try Again
          </Button>
        )}

        {onReset && (
          <Button onClick={onReset} variant="outline">
            Start Over
          </Button>
        )}

        {/* Error-specific actions */}
        {error.actions && error.actions.length > 0 && (
          <>
            {error.actions.map((action, index) => (
              <Button
                key={index}
                onClick={action.action}
                variant={action.primary ? "default" : "outline"}
              >
                {action.label}
              </Button>
            ))}
          </>
        )}
      </div>

      {/* Additional help for specific error types */}
      {error.type === "validation" && error.message.toLowerCase().includes("url") && (
        <div className="bg-muted/50 rounded-lg p-4 text-left space-y-2">
          <h4 className="text-sm font-medium text-foreground">
            Repository URL Examples:
          </h4>
          <ul className="text-xs text-muted-foreground space-y-1 font-mono">
            <li>• https://github.com/facebook/react</li>
            <li>• https://github.com/microsoft/vscode</li>
            <li>• github.com/vercel/next.js</li>
          </ul>
        </div>
      )}

      {error.type === "rateLimit" && (
        <div className="bg-muted/50 rounded-lg p-4 text-left space-y-2">
          <h4 className="text-sm font-medium text-foreground">
            Rate Limit Information:
          </h4>
          <p className="text-xs text-muted-foreground">
            GitHub API has usage limits. This typically resets every hour.
            Try analyzing a different repository or wait before retrying.
          </p>
        </div>
      )}

      {error.type === "analysis" && (
        <div className="bg-muted/50 rounded-lg p-4 text-left space-y-2">
          <h4 className="text-sm font-medium text-foreground">
            Analysis Tips:
          </h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• Try a smaller repository</li>
            <li>• Ensure the repository is public</li>
            <li>• Check if the repository has standard file structure</li>
          </ul>
        </div>
      )}

      {/* Timestamp */}
      <div className="text-xs text-muted-foreground">
        Error occurred at {error.timestamp.toLocaleTimeString()}
      </div>
    </div>
  )
}