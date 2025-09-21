import type {
  GitHubRepository,
  GitHubContent,
  GitHubTree,
  ApiResponse,
  ApiError,
  RateLimitInfo,
} from "@/types/api"

const GITHUB_API_BASE = "https://api.github.com"
const RATE_LIMIT_STORAGE_KEY = "github-api-rate-limit"

interface RateLimitState {
  limit: number
  remaining: number
  reset: number
  lastChecked: number
}

class GitHubApiClient {
  private rateLimitState: RateLimitState | null = null

  constructor() {
    this.loadRateLimitState()
  }

  private loadRateLimitState(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem(RATE_LIMIT_STORAGE_KEY)
        if (stored) {
          this.rateLimitState = JSON.parse(stored)
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  private saveRateLimitState(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage && this.rateLimitState) {
        localStorage.setItem(RATE_LIMIT_STORAGE_KEY, JSON.stringify(this.rateLimitState))
      }
    } catch {
      // Ignore storage errors
    }
  }

  private updateRateLimitFromHeaders(headers: Headers): void {
    const limit = headers.get("x-ratelimit-limit")
    const remaining = headers.get("x-ratelimit-remaining")
    const reset = headers.get("x-ratelimit-reset")

    if (limit && remaining && reset) {
      this.rateLimitState = {
        limit: parseInt(limit, 10),
        remaining: parseInt(remaining, 10),
        reset: parseInt(reset, 10) * 1000, // Convert to milliseconds
        lastChecked: Date.now(),
      }
      this.saveRateLimitState()
    }
  }

  private isRateLimited(): boolean {
    if (!this.rateLimitState) return false

    const now = Date.now()

    // If reset time has passed, we're no longer rate limited
    if (now > this.rateLimitState.reset) {
      return false
    }

    // If we have no remaining requests, we're rate limited
    return this.rateLimitState.remaining <= 0
  }

  private getRateLimitInfo(): RateLimitInfo | null {
    if (!this.rateLimitState) return null

    return {
      limit: this.rateLimitState.limit,
      remaining: this.rateLimitState.remaining,
      reset: this.rateLimitState.reset,
      retryAfter: Math.max(0, this.rateLimitState.reset - Date.now()),
    }
  }

  private async makeRequest<T>(endpoint: string): Promise<ApiResponse<T>> {
    // Check rate limit before making request
    if (this.isRateLimited()) {
      const rateLimitInfo = this.getRateLimitInfo()
      const retryAfter = rateLimitInfo ? Math.ceil((rateLimitInfo.retryAfter || 3600) / 1000 / 60) : 60

      const error: ApiError = {
        code: "rate_limit_exceeded",
        message: "API rate limit exceeded",
        details: `Try again in ${retryAfter} minutes`,
        timestamp: new Date().toISOString(),
        retryable: true,
        suggestedAction: "Wait for rate limit reset",
      }

      return {
        success: false,
        error,
        metadata: {
          requestId: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          duration: 0,
          cached: false,
          rateLimit: rateLimitInfo || undefined,
        },
      }
    }

    const requestId = crypto.randomUUID()
    const startTime = Date.now()

    try {
      const response = await fetch(`${GITHUB_API_BASE}${endpoint}`, {
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
      })

      // Update rate limit info from response headers
      this.updateRateLimitFromHeaders(response.headers)

      const duration = Date.now() - startTime

      if (!response.ok) {
        let errorCode = "unknown_error"
        let errorMessage = "An error occurred"
        let retryable = false

        switch (response.status) {
          case 404:
            errorCode = "not_found"
            errorMessage = "Repository not found"
            break
          case 401:
            errorCode = "unauthorized"
            errorMessage = "Authentication required"
            break
          case 403:
            if (response.headers.get("x-ratelimit-remaining") === "0") {
              errorCode = "rate_limit_exceeded"
              errorMessage = "API rate limit exceeded"
              retryable = true
            } else {
              errorCode = "forbidden"
              errorMessage = "Access forbidden"
            }
            break
          case 422:
            errorCode = "validation_failed"
            errorMessage = "Validation failed"
            break
          case 500:
          case 502:
          case 503:
          case 504:
            errorCode = "server_error"
            errorMessage = "GitHub server error"
            retryable = true
            break
        }

        const error: ApiError = {
          code: errorCode,
          message: errorMessage,
          details: await response.text().catch(() => ""),
          timestamp: new Date().toISOString(),
          retryable,
        }

        return {
          success: false,
          error,
          metadata: {
            requestId,
            timestamp: new Date().toISOString(),
            duration,
            cached: false,
            rateLimit: this.getRateLimitInfo() || undefined,
          },
        }
      }

      const data: T = await response.json()

      return {
        success: true,
        data,
        metadata: {
          requestId,
          timestamp: new Date().toISOString(),
          duration,
          cached: false,
          rateLimit: this.getRateLimitInfo() || undefined,
        },
      }
    } catch (networkError) {
      const error: ApiError = {
        code: "network_error",
        message: "Network request failed",
        details: networkError instanceof Error ? networkError.message : "Unknown network error",
        timestamp: new Date().toISOString(),
        retryable: true,
        suggestedAction: "Check your internet connection and try again",
      }

      return {
        success: false,
        error,
        metadata: {
          requestId,
          timestamp: new Date().toISOString(),
          duration: Date.now() - startTime,
          cached: false,
          rateLimit: this.getRateLimitInfo() || undefined,
        },
      }
    }
  }

  async getRepository(owner: string, repo: string): Promise<ApiResponse<GitHubRepository>> {
    return this.makeRequest<GitHubRepository>(`/repos/${owner}/${repo}`)
  }

  async getRepositoryContents(
    owner: string,
    repo: string,
    path: string = ""
  ): Promise<ApiResponse<GitHubContent[]>> {
    return this.makeRequest<GitHubContent[]>(`/repos/${owner}/${repo}/contents/${path}`)
  }

  async getRepositoryTree(
    owner: string,
    repo: string,
    sha: string = "HEAD",
    recursive: boolean = true
  ): Promise<ApiResponse<GitHubTree>> {
    const recursiveParam = recursive ? "?recursive=1" : ""
    return this.makeRequest<GitHubTree>(`/repos/${owner}/${repo}/git/trees/${sha}${recursiveParam}`)
  }

  async getFileContent(
    owner: string,
    repo: string,
    path: string
  ): Promise<ApiResponse<GitHubContent>> {
    return this.makeRequest<GitHubContent>(`/repos/${owner}/${repo}/contents/${path}`)
  }

  getRateLimitStatus(): RateLimitInfo | null {
    return this.getRateLimitInfo()
  }

  isCurrentlyRateLimited(): boolean {
    return this.isRateLimited()
  }
}

// Export singleton instance
export const githubApi = new GitHubApiClient()

// Export types for use in other modules
export type { GitHubRepository, GitHubContent, GitHubTree } from "@/types/api"