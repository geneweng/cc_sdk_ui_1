/**
 * Repository analysis flow integration tests
 * These tests MUST fail initially (TDD approach)
 */

import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { AnalysisFlow } from "@/components/analysis-flow"
import { AppProvider } from "@/components/providers"

// Mock external dependencies
jest.mock("@/lib/repository-analysis")
jest.mock("@/lib/github-api")

describe("Repository Analysis Flow Integration", () => {
  const mockAnalysisData = {
    success: true,
    data: {
      mermaidSyntax: "flowchart TD\n  A --> B\n  B --> C",
      diagramType: "flowchart",
      nodes: [
        { id: "A", label: "Component A", type: "component", dependencies: ["B"] },
        { id: "B", label: "Service B", type: "service", dependencies: ["C"] },
        { id: "C", label: "Utility C", type: "utility", dependencies: [] },
      ],
      relationships: [
        { from: "A", to: "B", type: "uses", strength: 3 },
        { from: "B", to: "C", type: "uses", strength: 2 },
      ],
      metadata: {
        generatedAt: new Date(),
        stats: { totalNodes: 3, totalRelationships: 2, complexity: 2 },
      },
    },
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe("Complete Analysis Flow", () => {
    it("should handle successful analysis end-to-end", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockResolvedValue(mockAnalysisData)

      render(
        <AppProvider>
          <AnalysisFlow />
        </AppProvider>
      )

      // Start with URL input
      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      // Should show loading state
      await waitFor(() => {
        expect(screen.getByText(/analyzing repository/i)).toBeInTheDocument()
      })

      // Should show progress updates
      await waitFor(() => {
        expect(screen.getByText(/fetching repository/i)).toBeInTheDocument()
      })

      // Should complete and show diagram
      await waitFor(() => {
        expect(screen.getByText(/analysis complete/i)).toBeInTheDocument()
        expect(screen.getByTestId("diagram-viewer")).toBeInTheDocument()
      })

      // Should display metadata
      expect(screen.getByText(/3 components/i)).toBeInTheDocument()
      expect(screen.getByText(/2 relationships/i)).toBeInTheDocument()
    })

    it("should handle analysis with progress updates", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")

      // Mock progressive analysis updates
      analyzeRepository.mockImplementation((request, progressCallback) => {
        setTimeout(() => progressCallback({ phase: "Fetching files", percentage: 25 }), 100)
        setTimeout(() => progressCallback({ phase: "Analyzing structure", percentage: 50 }), 200)
        setTimeout(() => progressCallback({ phase: "Generating diagram", percentage: 75 }), 300)
        setTimeout(() => progressCallback({ phase: "Complete", percentage: 100 }), 400)

        return new Promise(resolve => {
          setTimeout(() => resolve(mockAnalysisData), 500)
        })
      })

      render(
        <AppProvider>
          <AnalysisFlow />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      // Check progress updates
      await waitFor(() => {
        expect(screen.getByText(/fetching files/i)).toBeInTheDocument()
      })

      await waitFor(() => {
        expect(screen.getByText(/analyzing structure/i)).toBeInTheDocument()
      })

      await waitFor(() => {
        expect(screen.getByText(/generating diagram/i)).toBeInTheDocument()
      })

      await waitFor(() => {
        expect(screen.getByTestId("diagram-viewer")).toBeInTheDocument()
      })
    })

    it("should handle repository not found error", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockResolvedValue({
        success: false,
        error: {
          code: "REPOSITORY_NOT_FOUND",
          message: "Repository not found",
          retryable: false,
        },
      })

      render(
        <AppProvider>
          <AnalysisFlow />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/nonexistent/repo")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/repository not found/i)).toBeInTheDocument()
        expect(screen.getByRole("button", { name: /try different/i })).toBeInTheDocument()
      })
    })

    it("should handle rate limiting with retry option", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository
        .mockResolvedValueOnce({
          success: false,
          error: {
            code: "RATE_LIMIT_EXCEEDED",
            message: "Rate limit exceeded",
            retryable: true,
          },
        })
        .mockResolvedValueOnce(mockAnalysisData)

      render(
        <AppProvider>
          <AnalysisFlow />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      // Should show rate limit error
      await waitFor(() => {
        expect(screen.getByText(/rate limit exceeded/i)).toBeInTheDocument()
      })

      // Should have retry button
      const retryButton = screen.getByRole("button", { name: /retry/i })
      await user.click(retryButton)

      // Should succeed on retry
      await waitFor(() => {
        expect(screen.getByTestId("diagram-viewer")).toBeInTheDocument()
      })
    })

    it("should handle private repository error", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockResolvedValue({
        success: false,
        error: {
          code: "PRIVATE_REPOSITORY",
          message: "Repository is private",
          retryable: false,
        },
      })

      render(
        <AppProvider>
          <AnalysisFlow />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/private/repo")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/repository is private/i)).toBeInTheDocument()
        expect(screen.getByText(/public repositories only/i)).toBeInTheDocument()
      })
    })

    it("should allow canceling analysis", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")

      // Mock long-running analysis
      analyzeRepository.mockImplementation(() => {
        return new Promise(resolve => {
          setTimeout(() => resolve(mockAnalysisData), 5000)
        })
      })

      render(
        <AppProvider>
          <AnalysisFlow />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      // Should show cancel button during analysis
      await waitFor(() => {
        expect(screen.getByRole("button", { name: /cancel/i })).toBeInTheDocument()
      })

      const cancelButton = screen.getByRole("button", { name: /cancel/i })
      await user.click(cancelButton)

      // Should return to input state
      await waitFor(() => {
        expect(screen.getByPlaceholderText(/github repository/i)).toBeInTheDocument()
        expect(screen.queryByText(/analyzing/i)).not.toBeInTheDocument()
      })
    })

    it("should handle network errors gracefully", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockRejectedValue(new Error("Network error"))

      render(
        <AppProvider>
          <AnalysisFlow />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByText(/network error/i)).toBeInTheDocument()
        expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument()
      })
    })

    it("should maintain analysis history", async () => {
      const user = userEvent.setup()

      const { analyzeRepository } = require("@/lib/repository-analysis")
      analyzeRepository.mockResolvedValue(mockAnalysisData)

      render(
        <AppProvider>
          <AnalysisFlow />
        </AppProvider>
      )

      // Analyze first repository
      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      const analyzeButton = screen.getByRole("button", { name: /analyze/i })
      await user.click(analyzeButton)

      await waitFor(() => {
        expect(screen.getByTestId("diagram-viewer")).toBeInTheDocument()
      })

      // Should show "Analyze Another" button
      const analyzeAnotherButton = screen.getByRole("button", { name: /analyze another/i })
      await user.click(analyzeAnotherButton)

      // Should return to input state but keep history
      await waitFor(() => {
        expect(screen.getByPlaceholderText(/github repository/i)).toBeInTheDocument()
        expect(screen.getByText(/previous analysis/i)).toBeInTheDocument()
      })
    })
  })

  describe("Analysis Options", () => {
    it("should allow configuring analysis depth", async () => {
      const user = userEvent.setup()

      render(
        <AppProvider>
          <AnalysisFlow />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      // Open advanced options
      const advancedButton = screen.getByRole("button", { name: /advanced options/i })
      await user.click(advancedButton)

      // Configure depth
      const depthSlider = screen.getByRole("slider", { name: /analysis depth/i })
      await user.click(depthSlider)

      // Should update options
      expect(screen.getByText(/depth: 3/i)).toBeInTheDocument()
    })

    it("should allow including/excluding file types", async () => {
      const user = userEvent.setup()

      render(
        <AppProvider>
          <AnalysisFlow />
        </AppProvider>
      )

      const input = screen.getByPlaceholderText(/github repository/i)
      await user.type(input, "https://github.com/facebook/react")

      // Open advanced options
      const advancedButton = screen.getByRole("button", { name: /advanced options/i })
      await user.click(advancedButton)

      // Toggle test files
      const includeTestsCheckbox = screen.getByRole("checkbox", { name: /include test files/i })
      await user.click(includeTestsCheckbox)

      expect(includeTestsCheckbox).toBeChecked()
    })
  })
})