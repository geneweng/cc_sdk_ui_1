/**
 * Error scenarios and recovery integration tests
 * These tests MUST fail initially (TDD approach)
 */

import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { App } from "@/app/page"
import { AppProvider } from "@/components/providers"

// Mock dependencies
jest.mock("@/lib/repository-analysis")
jest.mock("@/lib/github-api")
jest.mock("@/lib/error-handling")

describe("Error Scenarios and Recovery Integration", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe("Network Error Handling", () => {
    it("should handle complete network failure", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockRejectedValue(new Error("Network error"))

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/network error/i)).toBeInTheDocument()
        expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument()
        expect(screen.getByText(/check your internet connection/i)).toBeInTheDocument()
      })
    })

    it("should handle intermittent connectivity issues", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository
        .mockRejectedValueOnce(new Error("Network timeout"))
        .mockRejectedValueOnce(new Error("Network timeout"))
        .mockResolvedValueOnce({
          success: true,
          data: {
            mermaidSyntax: "flowchart TD\n  A --> B",
            nodes: [],
            relationships: [],
            metadata: { stats: { totalNodes: 1 } },
          },
        })

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      // First failure
      await waitFor(() => {
        expect(screen.getByText(/network timeout/i)).toBeInTheDocument()
      })

      const retryButton = screen.getByRole("button", { name: /retry/i })
      await user.click(retryButton)

      // Second failure
      await waitFor(() => {
        expect(screen.getByText(/network timeout/i)).toBeInTheDocument()
      })

      await user.click(retryButton)

      // Third attempt succeeds
      await waitFor(() => {
        expect(screen.getByTestId("diagram-viewer")).toBeInTheDocument()
      })
    })

    it("should show offline indicator when disconnected", async () => {
      // Simulate offline state
      Object.defineProperty(navigator, "onLine", {
        writable: true,
        value: false,
      })

      window.dispatchEvent(new Event("offline"))

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      await waitFor(() => {
        expect(screen.getByText(/you are offline/i)).toBeInTheDocument()
        expect(screen.getByTestId("offline-indicator")).toBeInTheDocument()
      })
    })

    it("should recover when connection is restored", async () => {
      // Start offline
      Object.defineProperty(navigator, "onLine", {
        writable: true,
        value: false,
      })

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      window.dispatchEvent(new Event("offline"))

      await waitFor(() => {
        expect(screen.getByText(/you are offline/i)).toBeInTheDocument()
      })

      // Go back online
      Object.defineProperty(navigator, "onLine", {
        writable: true,
        value: true,
      })

      window.dispatchEvent(new Event("online"))

      await waitFor(() => {
        expect(screen.queryByText(/you are offline/i)).not.toBeInTheDocument()
        expect(screen.getByText(/connection restored/i)).toBeInTheDocument()
      })
    })
  })

  describe("API Error Handling", () => {
    it("should handle GitHub API rate limiting", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockResolvedValue({
        success: false,
        error: {
          code: "RATE_LIMIT_EXCEEDED",
          message: "API rate limit exceeded",
          retryable: true,
        },
        metadata: {
          rateLimit: {
            limit: 60,
            remaining: 0,
            reset: Date.now() + 3600000, // 1 hour from now
          },
        },
      })

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/rate limit exceeded/i)).toBeInTheDocument()
        expect(screen.getByText(/try again in 60 minutes/i)).toBeInTheDocument()
        expect(screen.getByRole("button", { name: /try different repository/i })).toBeInTheDocument()
      })
    })

    it("should handle API authentication errors", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockResolvedValue({
        success: false,
        error: {
          code: "UNAUTHORIZED",
          message: "Bad credentials",
          retryable: false,
        },
      })

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/private/repo")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/authentication failed/i)).toBeInTheDocument()
        expect(screen.getByText(/public repositories only/i)).toBeInTheDocument()
      })
    })

    it("should handle repository not found errors", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockResolvedValue({
        success: false,
        error: {
          code: "NOT_FOUND",
          message: "Repository not found",
          retryable: false,
        },
      })

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/nonexistent/repo")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/repository not found/i)).toBeInTheDocument()
        expect(screen.getByText(/check the url/i)).toBeInTheDocument()
        expect(screen.getByRole("button", { name: /try different/i })).toBeInTheDocument()
      })
    })

    it("should handle server errors with retry", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository
        .mockResolvedValueOnce({
          success: false,
          error: {
            code: "INTERNAL_ERROR",
            message: "Internal server error",
            retryable: true,
          },
        })
        .mockResolvedValueOnce({
          success: true,
          data: {
            mermaidSyntax: "flowchart TD\n  A --> B",
            nodes: [],
            relationships: [],
            metadata: { stats: { totalNodes: 1 } },
          },
        })

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/server error/i)).toBeInTheDocument()
      })

      const retryButton = screen.getByRole("button", { name: /retry/i })
      await user.click(retryButton)

      await waitFor(() => {
        expect(screen.getByTestId("diagram-viewer")).toBeInTheDocument()
      })
    })
  })

  describe("Analysis Error Handling", () => {
    it("should handle corrupted repository data", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockResolvedValue({
        success: false,
        error: {
          code: "CORRUPTED_DATA",
          message: "Repository data is corrupted",
          retryable: false,
        },
      })

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/corrupted/repo")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/corrupted data/i)).toBeInTheDocument()
        expect(screen.getByText(/try a different repository/i)).toBeInTheDocument()
      })
    })

    it("should handle analysis timeout", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockImplementation(() => {
        return new Promise((resolve) => {
          setTimeout(() => {
            resolve({
              success: false,
              error: {
                code: "TIMEOUT",
                message: "Analysis timed out",
                retryable: true,
              },
            })
          }, 100)
        })
      })

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/huge/repository")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/analysis timed out/i)).toBeInTheDocument()
        expect(screen.getByText(/try with smaller scope/i)).toBeInTheDocument()
      })
    })

    it("should handle insufficient permissions", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockResolvedValue({
        success: false,
        error: {
          code: "INSUFFICIENT_PERMISSIONS",
          message: "Insufficient permissions to analyze repository",
          retryable: false,
        },
      })

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/private/enterprise-repo")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/insufficient permissions/i)).toBeInTheDocument()
        expect(screen.getByText(/public repositories only/i)).toBeInTheDocument()
      })
    })
  })

  describe("Diagram Rendering Error Handling", () => {
    it("should handle mermaid rendering errors", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockResolvedValue({
        success: true,
        data: {
          mermaidSyntax: "invalid mermaid syntax",
          nodes: [],
          relationships: [],
          metadata: { stats: { totalNodes: 1 } },
        },
      })

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/error rendering diagram/i)).toBeInTheDocument()
        expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument()
        expect(screen.getByRole("button", { name: /report issue/i })).toBeInTheDocument()
      })
    })

    it("should handle browser compatibility issues", async () => {
      // Mock unsupported browser
      Object.defineProperty(window, "SVGElement", {
        value: undefined,
      })

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      await waitFor(() => {
        expect(screen.getByText(/browser not supported/i)).toBeInTheDocument()
        expect(screen.getByText(/use a modern browser/i)).toBeInTheDocument()
      })
    })

    it("should handle memory limitations for large diagrams", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockResolvedValue({
        success: true,
        data: {
          mermaidSyntax: "flowchart TD\n" + "A --> B\n".repeat(1000), // Very large diagram
          nodes: Array(1000).fill(null).map((_, i) => ({ id: `node${i}`, label: `Node ${i}` })),
          relationships: [],
          metadata: { stats: { totalNodes: 1000 } },
        },
      })

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/huge/monorepo")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/diagram too large/i)).toBeInTheDocument()
        expect(screen.getByText(/reduce scope/i)).toBeInTheDocument()
        expect(screen.getByRole("button", { name: /adjust options/i })).toBeInTheDocument()
      })
    })
  })

  describe("Recovery Mechanisms", () => {
    it("should allow resetting to initial state", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockRejectedValue(new Error("Fatal error"))

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/fatal error/i)).toBeInTheDocument()
      })

      const resetButton = screen.getByRole("button", { name: /start over/i })
      await user.click(resetButton)

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/github repository/i)).toBeInTheDocument()
        expect(screen.queryByText(/fatal error/i)).not.toBeInTheDocument()
      })
    })

    it("should preserve user input during error recovery", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockRejectedValue(new Error("Temporary error"))

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/temporary error/i)).toBeInTheDocument()
      })

      const retryButton = screen.getByRole("button", { name: /retry/i })
      await user.click(retryButton)

      // Input value should be preserved
      expect(input).toHaveValue("https://github.com/facebook/react")
    })

    it("should provide contextual help for errors", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockResolvedValue({
        success: false,
        error: {
          code: "REPOSITORY_TOO_LARGE",
          message: "Repository is too large to analyze",
          retryable: false,
        },
      })

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/massive/monorepo")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/repository too large/i)).toBeInTheDocument()
      })

      const helpButton = screen.getByRole("button", { name: /help/i })
      await user.click(helpButton)

      expect(screen.getByText(/analysis options/i)).toBeInTheDocument()
      expect(screen.getByText(/reduce depth/i)).toBeInTheDocument()
      expect(screen.getByText(/exclude directories/i)).toBeInTheDocument()
    })
  })

  describe("Error Reporting", () => {
    it("should allow reporting unexpected errors", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockRejectedValue(new Error("Unexpected error"))

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/unexpected error/i)).toBeInTheDocument()
      })

      const reportButton = screen.getByRole("button", { name: /report issue/i })
      await user.click(reportButton)

      expect(screen.getByText(/error report/i)).toBeInTheDocument()
      expect(screen.getByRole("textbox", { name: /describe/i })).toBeInTheDocument()
    })

    it("should collect diagnostic information for error reports", async () => {
      const user = userEvent.setup()

      render(
        <AppProvider>
          <App />
        </AppProvider>
      )

      // Trigger error state
      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockRejectedValue(new Error("Test error"))

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByRole("button", { name: /report issue/i })).toBeInTheDocument()
      })

      const reportButton = screen.getByRole("button", { name: /report issue/i })
      await user.click(reportButton)

      // Should include diagnostic info
      expect(screen.getByText(/browser:/i)).toBeInTheDocument()
      expect(screen.getByText(/error code:/i)).toBeInTheDocument()
      expect(screen.getByText(/timestamp:/i)).toBeInTheDocument()
    })
  })
})