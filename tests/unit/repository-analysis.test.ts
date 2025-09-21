/**
 * Repository analysis service unit tests
 * These tests MUST fail initially (TDD approach)
 */

import { analyzeRepository, createAnalysisRequest } from "@/lib/repository-analysis"
import type {
  Repository,
  AnalysisOptions,
  AnalysisRequest,
  AnalysisStatus,
} from "@/types/repository"
import type { DiagramData } from "@/types/diagram"

describe("Repository Analysis Service", () => {
  const mockRepository: Repository = {
    url: "https://github.com/facebook/react",
    owner: "facebook",
    name: "react",
    branch: "main",
    isPrivate: false,
    language: "JavaScript",
    size: 50000,
    lastUpdated: new Date("2024-01-01"),
  }

  const mockAnalysisOptions: AnalysisOptions = {
    depth: 2,
    includeTests: true,
    includeDocs: false,
    includeConfig: true,
    maxFiles: 100,
    focusAreas: ["src", "packages"],
  }

  describe("createAnalysisRequest", () => {
    it("should create a valid analysis request", () => {
      const request = createAnalysisRequest(mockRepository, mockAnalysisOptions)

      expect(request.id).toBeDefined()
      expect(request.repository).toEqual(mockRepository)
      expect(request.options).toEqual(mockAnalysisOptions)
      expect(request.status).toBe(AnalysisStatus.Created)
      expect(request.createdAt).toBeInstanceOf(Date)
      expect(request.completedAt).toBeUndefined()
      expect(request.error).toBeUndefined()
    })

    it("should use default options when none provided", () => {
      const request = createAnalysisRequest(mockRepository)

      expect(request.options.depth).toBe(2)
      expect(request.options.includeTests).toBe(false)
      expect(request.options.includeDocs).toBe(false)
      expect(request.options.includeConfig).toBe(true)
      expect(request.options.maxFiles).toBe(100)
    })

    it("should generate unique IDs for each request", () => {
      const request1 = createAnalysisRequest(mockRepository)
      const request2 = createAnalysisRequest(mockRepository)

      expect(request1.id).not.toBe(request2.id)
    })
  })

  describe("analyzeRepository", () => {
    it("should analyze a public repository successfully", async () => {
      const request = createAnalysisRequest(mockRepository, mockAnalysisOptions)
      const result = await analyzeRepository(request)

      expect(result.success).toBe(true)
      expect(result.data).toBeDefined()
      expect(result.error).toBeUndefined()

      const diagramData = result.data as DiagramData
      expect(diagramData.mermaidSyntax).toBeDefined()
      expect(diagramData.nodes).toBeInstanceOf(Array)
      expect(diagramData.relationships).toBeInstanceOf(Array)
      expect(diagramData.metadata.generatedAt).toBeInstanceOf(Date)
    })

    it("should handle private repositories", async () => {
      const privateRepo: Repository = {
        ...mockRepository,
        isPrivate: true,
      }
      const request = createAnalysisRequest(privateRepo)
      const result = await analyzeRepository(request)

      expect(result.success).toBe(false)
      expect(result.error).toBeDefined()
      expect(result.error?.code).toBe("PRIVATE_REPOSITORY")
    })

    it("should respect analysis options", async () => {
      const limitedOptions: AnalysisOptions = {
        depth: 1,
        includeTests: false,
        includeDocs: false,
        includeConfig: false,
        maxFiles: 10,
      }
      const request = createAnalysisRequest(mockRepository, limitedOptions)
      const result = await analyzeRepository(request)

      expect(result.success).toBe(true)
      const diagramData = result.data as DiagramData
      expect(diagramData.metadata.analysisOptions).toEqual(limitedOptions)
      expect(diagramData.metadata.stats.depth).toBeLessThanOrEqual(1)
    })

    it("should handle analysis progress tracking", async () => {
      const request = createAnalysisRequest(mockRepository)
      const progressCallback = jest.fn()

      const result = await analyzeRepository(request, progressCallback)

      expect(progressCallback).toHaveBeenCalled()
      expect(progressCallback).toHaveBeenCalledWith(
        expect.objectContaining({
          phase: expect.any(String),
          filesProcessed: expect.any(Number),
          totalFiles: expect.any(Number),
          percentage: expect.any(Number),
        })
      )
    })

    it("should handle network errors gracefully", async () => {
      const invalidRepo: Repository = {
        ...mockRepository,
        url: "https://github.com/nonexistent/repository",
        owner: "nonexistent",
        name: "repository",
      }
      const request = createAnalysisRequest(invalidRepo)
      const result = await analyzeRepository(request)

      expect(result.success).toBe(false)
      expect(result.error).toBeDefined()
      expect(result.error?.code).toBe("REPOSITORY_NOT_FOUND")
      expect(result.error?.retryable).toBe(false)
    })

    it("should handle rate limiting", async () => {
      // Mock rate limit scenario
      jest.spyOn(global, "fetch").mockRejectedValueOnce(
        new Error("API rate limit exceeded")
      )

      const request = createAnalysisRequest(mockRepository)
      const result = await analyzeRepository(request)

      expect(result.success).toBe(false)
      expect(result.error?.code).toBe("RATE_LIMIT_EXCEEDED")
      expect(result.error?.retryable).toBe(true)
    })

    it("should generate valid mermaid syntax", async () => {
      const request = createAnalysisRequest(mockRepository)
      const result = await analyzeRepository(request)

      if (result.success && result.data) {
        const diagramData = result.data as DiagramData
        expect(diagramData.mermaidSyntax).toMatch(/^(graph|flowchart)/)
        expect(diagramData.mermaidSyntax).toContain("-->")
      }
    })

    it("should include metadata about the analysis", async () => {
      const request = createAnalysisRequest(mockRepository, mockAnalysisOptions)
      const result = await analyzeRepository(request)

      if (result.success && result.data) {
        const diagramData = result.data as DiagramData
        expect(diagramData.metadata).toBeDefined()
        expect(diagramData.metadata.generatedAt).toBeInstanceOf(Date)
        expect(diagramData.metadata.analysisOptions).toEqual(mockAnalysisOptions)
        expect(diagramData.metadata.stats.totalNodes).toBeGreaterThan(0)
      }
    })
  })
})