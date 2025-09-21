/**
 * Error handling unit tests
 * These tests MUST fail initially (TDD approach)
 */

import {
  createAppError,
  handleApiError,
  isRetryableError,
  formatErrorMessage,
  getErrorSuggestion,
} from "@/lib/error-handling"
import type { AppError, ErrorType } from "@/types/ui"
import type { ApiError } from "@/types/api"

describe("Error Handling", () => {
  describe("createAppError", () => {
    it("should create a validation error", () => {
      const error = createAppError(
        "validation" as ErrorType,
        "Invalid URL format",
        "The provided URL does not match GitHub repository pattern"
      )

      expect(error.type).toBe("validation")
      expect(error.message).toBe("Invalid URL format")
      expect(error.details).toBe("The provided URL does not match GitHub repository pattern")
      expect(error.timestamp).toBeInstanceOf(Date)
      expect(error.recoverable).toBe(true)
    })

    it("should create a network error", () => {
      const error = createAppError(
        "network" as ErrorType,
        "Failed to fetch repository data"
      )

      expect(error.type).toBe("network")
      expect(error.recoverable).toBe(true)
      expect(error.actions).toBeDefined()
      expect(error.actions?.length).toBeGreaterThan(0)
    })

    it("should create a non-recoverable error for unknown types", () => {
      const error = createAppError(
        "unknown" as ErrorType,
        "Something went wrong"
      )

      expect(error.type).toBe("unknown")
      expect(error.recoverable).toBe(false)
    })

    it("should include error actions for recoverable errors", () => {
      const error = createAppError(
        "network" as ErrorType,
        "Connection failed"
      )

      expect(error.actions).toBeDefined()
      expect(error.actions?.some(action => action.label.includes("Retry"))).toBe(true)
    })
  })

  describe("handleApiError", () => {
    it("should handle GitHub API rate limit errors", () => {
      const apiError: ApiError = {
        code: "rate_limit_exceeded",
        message: "API rate limit exceeded",
        details: "Try again in 60 minutes",
        timestamp: new Date().toISOString(),
        retryable: true,
        suggestedAction: "Wait for rate limit reset",
      }

      const appError = handleApiError(apiError)

      expect(appError.type).toBe("rateLimit")
      expect(appError.message).toContain("rate limit")
      expect(appError.recoverable).toBe(true)
    })

    it("should handle repository not found errors", () => {
      const apiError: ApiError = {
        code: "not_found",
        message: "Repository not found",
        details: "The repository may be private or does not exist",
        timestamp: new Date().toISOString(),
        retryable: false,
      }

      const appError = handleApiError(apiError)

      expect(appError.type).toBe("validation")
      expect(appError.recoverable).toBe(false)
    })

    it("should handle authentication errors", () => {
      const apiError: ApiError = {
        code: "unauthorized",
        message: "Bad credentials",
        details: "Invalid or missing authentication token",
        timestamp: new Date().toISOString(),
        retryable: false,
      }

      const appError = handleApiError(apiError)

      expect(appError.type).toBe("network")
      expect(appError.message).toContain("authentication")
    })

    it("should handle generic API errors", () => {
      const apiError: ApiError = {
        code: "internal_error",
        message: "Internal server error",
        details: "Something went wrong on our end",
        timestamp: new Date().toISOString(),
        retryable: true,
      }

      const appError = handleApiError(apiError)

      expect(appError.type).toBe("network")
      expect(appError.recoverable).toBe(true)
    })
  })

  describe("isRetryableError", () => {
    it("should identify retryable errors", () => {
      const retryableErrors: AppError[] = [
        createAppError("network", "Connection timeout"),
        createAppError("rateLimit", "Rate limit exceeded"),
        createAppError("analysis", "Analysis service unavailable"),
      ]

      retryableErrors.forEach((error) => {
        expect(isRetryableError(error)).toBe(true)
      })
    })

    it("should identify non-retryable errors", () => {
      const nonRetryableErrors: AppError[] = [
        createAppError("validation", "Invalid URL"),
        createAppError("unknown", "Unknown error"),
      ]

      nonRetryableErrors.forEach((error) => {
        expect(isRetryableError(error)).toBe(false)
      })
    })

    it("should respect the recoverable flag", () => {
      const error = createAppError("network", "Network error")
      error.recoverable = false

      expect(isRetryableError(error)).toBe(false)
    })
  })

  describe("formatErrorMessage", () => {
    it("should format user-friendly error messages", () => {
      const error = createAppError(
        "validation",
        "Invalid URL format",
        "The URL must be a valid GitHub repository URL"
      )

      const formatted = formatErrorMessage(error)

      expect(formatted).toContain("Invalid URL format")
      expect(formatted).not.toContain("validation")
      expect(formatted).toMatch(/^[A-Z]/) // Should start with capital letter
      expect(formatted).toMatch(/[.!]$/) // Should end with punctuation
    })

    it("should handle errors without details", () => {
      const error = createAppError("network", "Connection failed")

      const formatted = formatErrorMessage(error)

      expect(formatted).toBe("Connection failed.")
    })

    it("should combine message and details appropriately", () => {
      const error = createAppError(
        "rateLimit",
        "Rate limit exceeded",
        "Try again in 60 minutes"
      )

      const formatted = formatErrorMessage(error)

      expect(formatted).toContain("Rate limit exceeded")
      expect(formatted).toContain("Try again in 60 minutes")
    })
  })

  describe("getErrorSuggestion", () => {
    it("should provide suggestions for validation errors", () => {
      const error = createAppError("validation", "Invalid URL")

      const suggestion = getErrorSuggestion(error)

      expect(suggestion).toContain("URL")
      expect(suggestion).toMatch(/github\.com/i)
    })

    it("should provide suggestions for network errors", () => {
      const error = createAppError("network", "Connection failed")

      const suggestion = getErrorSuggestion(error)

      expect(suggestion).toMatch(/(check.*connection|try.*again)/i)
    })

    it("should provide suggestions for rate limit errors", () => {
      const error = createAppError("rateLimit", "Rate limit exceeded")

      const suggestion = getErrorSuggestion(error)

      expect(suggestion).toMatch(/(wait|try.*later)/i)
    })

    it("should provide generic suggestion for unknown errors", () => {
      const error = createAppError("unknown", "Something went wrong")

      const suggestion = getErrorSuggestion(error)

      expect(suggestion).toMatch(/(refresh|try.*again)/i)
    })

    it("should handle rendering errors with specific suggestions", () => {
      const error = createAppError("rendering", "Failed to render diagram")

      const suggestion = getErrorSuggestion(error)

      expect(suggestion).toMatch(/(browser|diagram)/i)
    })

    it("should handle analysis errors with specific suggestions", () => {
      const error = createAppError("analysis", "Analysis failed")

      const suggestion = getErrorSuggestion(error)

      expect(suggestion).toMatch(/(repository|analysis)/i)
    })
  })
})