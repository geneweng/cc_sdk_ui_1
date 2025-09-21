import * as React from "react"
import type { AppError, ErrorAction } from "@/types/ui"
import { ErrorType } from "@/types/ui"
import type { ApiError } from "@/types/api"

export function createAppError(
  type: ErrorType,
  message: string,
  details?: string
): AppError {
  const error: AppError = {
    type,
    message,
    details,
    timestamp: new Date(),
    recoverable: isRecoverableErrorType(type),
    actions: [],
  }

  // Add appropriate actions based on error type
  if (error.recoverable) {
    error.actions = generateErrorActions(error)
  }

  return error
}

export function handleApiError(apiError: ApiError): AppError {
  let errorType: ErrorType = ErrorType.Unknown
  let message = apiError.message

  // Map API error codes to app error types
  switch (apiError.code) {
    case "rate_limit_exceeded":
      errorType = ErrorType.RateLimit
      message = "API rate limit exceeded"
      break

    case "not_found":
    case "REPOSITORY_NOT_FOUND":
      errorType = ErrorType.Validation
      message = "Repository not found"
      break

    case "unauthorized":
    case "forbidden":
      errorType = ErrorType.Network
      message = "Authentication failed - public repositories only"
      break

    case "network_error":
      errorType = ErrorType.Network
      message = "Network connection failed"
      break

    case "validation_failed":
      errorType = ErrorType.Validation
      message = "Invalid repository data"
      break

    case "server_error":
    case "internal_error":
      errorType = ErrorType.Network
      message = "Server error occurred"
      break

    case "PRIVATE_REPOSITORY":
      errorType = ErrorType.Validation
      message = "Repository is private"
      break

    case "ANALYSIS_ERROR":
      errorType = ErrorType.Analysis
      message = "Analysis failed"
      break

    case "TIMEOUT":
      errorType = ErrorType.Analysis
      message = "Analysis timed out"
      break

    case "CORRUPTED_DATA":
      errorType = ErrorType.Analysis
      message = "Repository data is corrupted"
      break
  }

  return createAppError(errorType, message, apiError.details)
}

export function isRetryableError(error: AppError): boolean {
  if (!error.recoverable) return false

  // Check specific error types that are retryable
  const retryableTypes: ErrorType[] = [ErrorType.Network, ErrorType.RateLimit, ErrorType.Analysis]
  return retryableTypes.includes(error.type)
}

export function formatErrorMessage(error: AppError): string {
  let message = error.message

  // Ensure proper capitalization
  message = message.charAt(0).toUpperCase() + message.slice(1)

  // Add details if available and different from message
  if (error.details && error.details !== error.message) {
    message += `. ${error.details}`
  }

  // Ensure proper punctuation
  if (!message.endsWith(".") && !message.endsWith("!") && !message.endsWith("?")) {
    message += "."
  }

  return message
}

export function getErrorSuggestion(error: AppError): string {
  switch (error.type) {
    case "validation":
      if (error.message.toLowerCase().includes("url")) {
        return "Please enter a valid GitHub repository URL (e.g., https://github.com/owner/repository)"
      }
      if (error.message.toLowerCase().includes("private")) {
        return "This tool only works with public repositories. Please try a public repository instead."
      }
      return "Please check your input and try again."

    case "network":
      if (error.message.toLowerCase().includes("rate limit")) {
        return "GitHub API rate limit reached. Please wait a few minutes before trying again."
      }
      if (error.message.toLowerCase().includes("authentication")) {
        return "This tool only supports public repositories. Authentication is not required."
      }
      return "Please check your internet connection and try again."

    case "rateLimit":
      return "You've reached the GitHub API rate limit. Please wait about an hour before trying again, or try a different repository."

    case "analysis":
      if (error.message.toLowerCase().includes("timeout")) {
        return "The repository is too large to analyze quickly. Try using advanced options to reduce the scope."
      }
      if (error.message.toLowerCase().includes("corrupted")) {
        return "The repository data appears to be corrupted. Please try a different repository."
      }
      return "Repository analysis failed. Please try again or use a different repository."

    case "rendering":
      return "There was a problem rendering the diagram. Please try refreshing the page or use a different browser."

    case "unknown":
    default:
      return "An unexpected error occurred. Please refresh the page and try again."
  }
}

function isRecoverableErrorType(type: ErrorType): boolean {
  const recoverableTypes: ErrorType[] = [ErrorType.Network, ErrorType.RateLimit, ErrorType.Analysis, ErrorType.Rendering]
  return recoverableTypes.includes(type)
}

function generateErrorActions(error: AppError): ErrorAction[] {
  const actions: ErrorAction[] = []

  switch (error.type) {
    case "network":
      actions.push({
        label: "Retry",
        action: () => window.location.reload(),
        primary: true,
      })
      break

    case "rateLimit":
      actions.push({
        label: "Try Different Repository",
        action: () => {
          // This would reset the form - implementation depends on app structure
          window.dispatchEvent(new CustomEvent("resetForm"))
        },
        primary: true,
      })
      break

    case "analysis":
      actions.push({
        label: "Retry",
        action: () => {
          window.dispatchEvent(new CustomEvent("retryAnalysis"))
        },
        primary: true,
      })

      if (error.message.toLowerCase().includes("timeout")) {
        actions.push({
          label: "Adjust Options",
          action: () => {
            window.dispatchEvent(new CustomEvent("showAdvancedOptions"))
          },
        })
      }
      break

    case "rendering":
      actions.push({
        label: "Retry",
        action: () => {
          window.dispatchEvent(new CustomEvent("retryRendering"))
        },
        primary: true,
      })

      actions.push({
        label: "Report Issue",
        action: () => {
          window.dispatchEvent(new CustomEvent("reportIssue", { detail: error }))
        },
      })
      break

    case "validation":
      if (!error.message.toLowerCase().includes("private")) {
        actions.push({
          label: "Try Different Repository",
          action: () => {
            window.dispatchEvent(new CustomEvent("resetForm"))
          },
          primary: true,
        })
      }
      break
  }

  return actions
}

// Utility function to create common error scenarios
export const CommonErrors = {
  repositoryNotFound: () => createAppError(
    ErrorType.Validation,
    "Repository not found",
    "The repository may not exist or may be private"
  ),

  rateLimitExceeded: (resetTime?: number) => {
    const minutes = resetTime ? Math.ceil((resetTime - Date.now()) / 1000 / 60) : 60
    return createAppError(
      ErrorType.RateLimit,
      "Rate limit exceeded",
      `Try again in ${minutes} minutes`
    )
  },

  networkError: () => createAppError(
    ErrorType.Network,
    "Network error",
    "Please check your internet connection"
  ),

  analysisTimeout: () => createAppError(
    ErrorType.Analysis,
    "Analysis timed out",
    "The repository is too large or complex to analyze"
  ),

  invalidUrl: () => createAppError(
    ErrorType.Validation,
    "Invalid URL format",
    "Please enter a valid GitHub repository URL"
  ),

  privateRepository: () => createAppError(
    ErrorType.Validation,
    "Repository is private",
    "This tool only supports public repositories"
  ),

  renderingError: () => createAppError(
    ErrorType.Rendering,
    "Failed to render diagram",
    "There was a problem generating the visualization"
  ),
}

// Error boundary helper
export function withErrorBoundary<T extends Record<string, unknown>>(
  component: React.ComponentType<T>
): React.ComponentType<T> {
  const WrappedComponent = (props: T) => {
    try {
      return React.createElement(component, props)
    } catch (error) {
      const appError = createAppError(
        ErrorType.Rendering,
        "Component error",
        error instanceof Error ? error.message : "Unknown rendering error"
      )

      // Trigger error handling
      window.dispatchEvent(new CustomEvent("componentError", { detail: appError }))

      return React.createElement(
        "div",
        { className: "error-fallback" },
        "Something went wrong. Please refresh the page."
      )
    }
  }

  WrappedComponent.displayName = `withErrorBoundary(${component.displayName || component.name})`
  return WrappedComponent
}