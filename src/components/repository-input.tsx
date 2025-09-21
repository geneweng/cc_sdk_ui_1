"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { validateGitHubUrl } from "@/lib/url-validation"
import type { RepositoryValidationResult } from "@/lib/url-validation"

interface RepositoryInputProps {
  onSubmit: (url: string) => void
  isLoading?: boolean
  disabled?: boolean
  placeholder?: string
  className?: string
}

export function RepositoryInput({
  onSubmit,
  isLoading = false,
  disabled = false,
  placeholder = "Enter GitHub repository URL (e.g., https://github.com/owner/repo)",
  className = "",
}: RepositoryInputProps) {
  const [url, setUrl] = React.useState("")
  const [validation, setValidation] = React.useState<RepositoryValidationResult | null>(null)
  const [hasInteracted, setHasInteracted] = React.useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!url.trim()) {
      setValidation({
        isValid: false,
        repository: undefined,
        error: "Please enter a repository URL",
      })
      return
    }

    const result = validateGitHubUrl(url.trim())
    setValidation(result)

    if (result.isValid && result.repository) {
      onSubmit(url.trim())
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newUrl = e.target.value
    setUrl(newUrl)
    setHasInteracted(true)

    if (newUrl.trim()) {
      const result = validateGitHubUrl(newUrl.trim())
      setValidation(result)
    } else {
      setValidation(null)
    }
  }

  const handleInputBlur = () => {
    setHasInteracted(true)
    if (url.trim()) {
      const result = validateGitHubUrl(url.trim())
      setValidation(result)
    }
  }

  const showError = hasInteracted && validation && !validation.isValid
  const showSuccess = hasInteracted && validation && validation.isValid

  return (
    <div className={`space-y-4 ${className}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <div className="relative">
            <input
              type="url"
              value={url}
              onChange={handleInputChange}
              onBlur={handleInputBlur}
              placeholder={placeholder}
              disabled={disabled || isLoading}
              className={`
                w-full px-4 py-3 rounded-md border text-sm
                bg-background text-foreground
                placeholder:text-muted-foreground
                focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
                disabled:cursor-not-allowed disabled:opacity-50
                transition-colors
                ${showError
                  ? "border-destructive focus:ring-destructive"
                  : showSuccess
                    ? "border-green-500 focus:ring-green-500"
                    : "border-input"
                }
              `}
              aria-label="GitHub repository URL"
              aria-invalid={showError ? "true" : "false"}
              aria-describedby={showError ? "url-error" : undefined}
            />

            {showSuccess && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <svg
                  className="h-5 w-5 text-green-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            )}
          </div>

          {showError && validation?.error && (
            <div id="url-error" className="text-sm text-destructive">
              <p>{validation.error}</p>
            </div>
          )}

          {showSuccess && validation?.repository && (
            <div className="text-sm text-green-600 dark:text-green-400">
              <p>
                Repository: {validation.repository.owner}/{validation.repository.name}
              </p>
            </div>
          )}
        </div>

        <Button
          type="submit"
          disabled={disabled || isLoading || !validation?.isValid}
          className="w-full"
        >
          {isLoading ? (
            <div className="flex items-center space-x-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              <span>Analyzing Repository...</span>
            </div>
          ) : (
            "Analyze Repository"
          )}
        </Button>
      </form>

      {validation?.repository && (
        <div className="text-xs text-muted-foreground">
          <p>
            This will analyze the public repository structure and generate an architecture diagram.
          </p>
        </div>
      )}
    </div>
  )
}