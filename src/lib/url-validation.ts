import type { Repository, RepositoryValidationResult } from "@/types/repository"

export type { RepositoryValidationResult }

const GITHUB_URL_PATTERN = /^https:\/\/github\.com\/([^\/]+)\/([^\/]+)(?:\/.*)?$/

export function validateGitHubUrl(url: string): RepositoryValidationResult {
  if (!url || typeof url !== "string") {
    return {
      isValid: false,
      error: "URL is required",
      suggestions: ["Enter a valid GitHub repository URL"],
    }
  }

  const trimmedUrl = url.trim()

  // Check if it's a basic URL without protocol
  if (trimmedUrl.match(/^github\.com\/[^\/]+\/[^\/]+/)) {
    return {
      isValid: false,
      error: "Missing protocol",
      suggestions: [`https://${trimmedUrl}`],
    }
  }

  // Check if it matches GitHub URL pattern
  const match = trimmedUrl.match(GITHUB_URL_PATTERN)

  if (!match) {
    const suggestions: string[] = []

    if (!trimmedUrl.includes("github.com")) {
      suggestions.push("Must be a GitHub repository URL")
    }

    if (trimmedUrl.includes("github.com") && !trimmedUrl.includes("/", 19)) {
      suggestions.push("Include repository name")
    }

    if (trimmedUrl.startsWith("http://")) {
      suggestions.push(trimmedUrl.replace("http://", "https://"))
    }

    return {
      isValid: false,
      error: "Invalid GitHub repository URL format",
      suggestions: suggestions.length > 0 ? suggestions : ["Format: https://github.com/owner/repository"],
    }
  }

  const [, owner, name] = match

  // Validate owner and repository name
  if (!owner || owner.length === 0) {
    return {
      isValid: false,
      error: "Repository owner is required",
      suggestions: ["Include the repository owner name"],
    }
  }

  if (!name || name.length === 0) {
    return {
      isValid: false,
      error: "Repository name is required",
      suggestions: ["Include the repository name"],
    }
  }

  // Create repository object
  const repository: Repository = {
    url: `https://github.com/${owner}/${name}`,
    owner,
    name,
    branch: "main", // Default branch
    isPrivate: false, // Assume public by default
    language: undefined,
    size: undefined,
    lastUpdated: undefined,
  }

  return {
    isValid: true,
    repository,
    suggestions: [],
  }
}

export function isValidGitHubUrl(url: string): boolean {
  return validateGitHubUrl(url).isValid
}

export function extractRepositoryInfo(url: string): { owner: string; name: string } | null {
  const result = validateGitHubUrl(url)
  if (result.isValid && result.repository) {
    return {
      owner: result.repository.owner,
      name: result.repository.name,
    }
  }
  return null
}