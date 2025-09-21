/**
 * URL validation unit tests
 * These tests MUST fail initially (TDD approach)
 */

import { validateGitHubUrl } from "@/lib/url-validation"
import type { RepositoryValidationResult } from "@/types/repository"

describe("URL Validation", () => {
  describe("validateGitHubUrl", () => {
    it("should validate correct GitHub repository URLs", () => {
      const validUrls = [
        "https://github.com/facebook/react",
        "https://github.com/microsoft/vscode",
        "https://github.com/vercel/next.js",
        "https://github.com/user-name/repo-name",
      ]

      validUrls.forEach((url) => {
        const result: RepositoryValidationResult = validateGitHubUrl(url)
        expect(result.isValid).toBe(true)
        expect(result.repository).toBeDefined()
        expect(result.repository?.url).toBe(url)
        expect(result.repository?.owner).toBeDefined()
        expect(result.repository?.name).toBeDefined()
        expect(result.error).toBeUndefined()
      })
    })

    it("should reject invalid GitHub URLs", () => {
      const invalidUrls = [
        "not-a-url",
        "https://example.com",
        "https://github.com",
        "https://github.com/user",
        "https://github.com/user/",
        "https://gitlab.com/user/repo",
        "",
        "mailto:test@example.com",
      ]

      invalidUrls.forEach((url) => {
        const result: RepositoryValidationResult = validateGitHubUrl(url)
        expect(result.isValid).toBe(false)
        expect(result.repository).toBeUndefined()
        expect(result.error).toBeDefined()
        expect(result.suggestions).toBeDefined()
      })
    })

    it("should extract owner and repository name correctly", () => {
      const testCases = [
        {
          url: "https://github.com/facebook/react",
          expectedOwner: "facebook",
          expectedName: "react",
        },
        {
          url: "https://github.com/microsoft/vscode",
          expectedOwner: "microsoft",
          expectedName: "vscode",
        },
      ]

      testCases.forEach(({ url, expectedOwner, expectedName }) => {
        const result = validateGitHubUrl(url)
        expect(result.isValid).toBe(true)
        expect(result.repository?.owner).toBe(expectedOwner)
        expect(result.repository?.name).toBe(expectedName)
      })
    })

    it("should handle URLs with additional path segments", () => {
      const urlsWithPaths = [
        "https://github.com/facebook/react/tree/main",
        "https://github.com/facebook/react/blob/main/README.md",
        "https://github.com/facebook/react/issues/123",
      ]

      urlsWithPaths.forEach((url) => {
        const result = validateGitHubUrl(url)
        expect(result.isValid).toBe(true)
        expect(result.repository?.owner).toBe("facebook")
        expect(result.repository?.name).toBe("react")
      })
    })

    it("should provide helpful suggestions for invalid URLs", () => {
      const testCases = [
        {
          url: "github.com/user/repo",
          expectedSuggestion: "https://github.com/user/repo",
        },
        {
          url: "https://github.com/user",
          expectedSuggestion: "Include repository name",
        },
      ]

      testCases.forEach(({ url, expectedSuggestion }) => {
        const result = validateGitHubUrl(url)
        expect(result.isValid).toBe(false)
        expect(result.suggestions).toContain(expectedSuggestion)
      })
    })

    it("should set default branch to main", () => {
      const result = validateGitHubUrl("https://github.com/facebook/react")
      expect(result.repository?.branch).toBe("main")
    })

    it("should mark repository as not private by default", () => {
      const result = validateGitHubUrl("https://github.com/facebook/react")
      expect(result.repository?.isPrivate).toBe(false)
    })
  })
})