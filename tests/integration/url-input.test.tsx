/**
 * URL input and validation integration tests
 * These tests MUST fail initially (TDD approach)
 */

import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { RepositoryInput } from "@/components/repository-input"

describe("URL Input Integration", () => {
  const mockOnSubmit = jest.fn()

  beforeEach(() => {
    mockOnSubmit.mockClear()
  })

  describe("RepositoryInput Component", () => {
    it("should render input field with placeholder", () => {
      render(
        <RepositoryInput
          onSubmit={mockOnSubmit}
          placeholder="Enter GitHub repository URL"
        />
      )

      const input = screen.getByPlaceholderText("Enter GitHub repository URL")
      expect(input).toBeInTheDocument()
      expect(input).toHaveAttribute("type", "url")
    })

    it("should validate URL in real-time", async () => {
      const user = userEvent.setup()

      render(<RepositoryInput onSubmit={mockOnSubmit} />)

      const input = screen.getByRole("textbox")
      await user.type(input, "invalid-url")

      await waitFor(() => {
        expect(screen.getByText(/invalid url format/i)).toBeInTheDocument()
      })
    })

    it("should show validation success for valid URLs", async () => {
      const user = userEvent.setup()

      render(<RepositoryInput onSubmit={mockOnSubmit} />)

      const input = screen.getByRole("textbox")
      await user.type(input, "https://github.com/facebook/react")

      await waitFor(() => {
        expect(screen.queryByText(/invalid/i)).not.toBeInTheDocument()
        expect(screen.getByText(/valid repository/i)).toBeInTheDocument()
      })
    })

    it("should enable submit button only for valid URLs", async () => {
      const user = userEvent.setup()

      render(<RepositoryInput onSubmit={mockOnSubmit} />)

      const input = screen.getByRole("textbox")
      const submitButton = screen.getByRole("button", { name: /analyze/i })

      // Initially disabled
      expect(submitButton).toBeDisabled()

      // Still disabled for invalid URL
      await user.type(input, "invalid-url")
      await waitFor(() => {
        expect(submitButton).toBeDisabled()
      })

      // Enabled for valid URL
      await user.clear(input)
      await user.type(input, "https://github.com/facebook/react")
      await waitFor(() => {
        expect(submitButton).toBeEnabled()
      })
    })

    it("should call onSubmit with valid URL", async () => {
      const user = userEvent.setup()

      render(<RepositoryInput onSubmit={mockOnSubmit} />)

      const input = screen.getByRole("textbox")
      const submitButton = screen.getByRole("button", { name: /analyze/i })

      await user.type(input, "https://github.com/facebook/react")
      await user.click(submitButton)

      expect(mockOnSubmit).toHaveBeenCalledWith("https://github.com/facebook/react")
    })

    it("should submit on Enter key press", async () => {
      const user = userEvent.setup()

      render(<RepositoryInput onSubmit={mockOnSubmit} />)

      const input = screen.getByRole("textbox")
      await user.type(input, "https://github.com/facebook/react")
      await user.keyboard("{Enter}")

      expect(mockOnSubmit).toHaveBeenCalledWith("https://github.com/facebook/react")
    })

    it("should not submit invalid URLs", async () => {
      const user = userEvent.setup()

      render(<RepositoryInput onSubmit={mockOnSubmit} />)

      const input = screen.getByRole("textbox")
      await user.type(input, "invalid-url")
      await user.keyboard("{Enter}")

      expect(mockOnSubmit).not.toHaveBeenCalled()
    })

    it("should show loading state", () => {
      render(<RepositoryInput onSubmit={mockOnSubmit} isLoading={true} />)

      const submitButton = screen.getByRole("button")
      expect(submitButton).toBeDisabled()
      expect(screen.getByText(/analyzing/i)).toBeInTheDocument()
    })

    it("should display error messages", () => {
      const errorMessage = "Repository not found"

      render(
        <RepositoryInput onSubmit={mockOnSubmit} error={errorMessage} />
      )

      expect(screen.getByText(errorMessage)).toBeInTheDocument()
      expect(screen.getByRole("alert")).toBeInTheDocument()
    })

    it("should provide autocomplete suggestions", async () => {
      const user = userEvent.setup()

      render(<RepositoryInput onSubmit={mockOnSubmit} />)

      const input = screen.getByRole("textbox")
      await user.type(input, "github.com/")

      await waitFor(() => {
        expect(screen.getByText(/add https:\/\//i)).toBeInTheDocument()
      })
    })

    it("should handle paste events", async () => {
      const user = userEvent.setup()

      render(<RepositoryInput onSubmit={mockOnSubmit} />)

      const input = screen.getByRole("textbox")
      await user.click(input)

      // Simulate paste event
      await user.paste("https://github.com/microsoft/vscode")

      await waitFor(() => {
        expect(input).toHaveValue("https://github.com/microsoft/vscode")
      })
    })

    it("should focus input on component mount when autoFocus is true", () => {
      render(<RepositoryInput onSubmit={mockOnSubmit} autoFocus={true} />)

      const input = screen.getByRole("textbox")
      expect(input).toHaveFocus()
    })

    it("should clear error when user starts typing", async () => {
      const user = userEvent.setup()

      render(
        <RepositoryInput
          onSubmit={mockOnSubmit}
          error="Previous error message"
        />
      )

      expect(screen.getByText("Previous error message")).toBeInTheDocument()

      const input = screen.getByRole("textbox")
      await user.type(input, "h")

      await waitFor(() => {
        expect(screen.queryByText("Previous error message")).not.toBeInTheDocument()
      })
    })

    it("should show different validation messages for different error types", async () => {
      const user = userEvent.setup()

      render(<RepositoryInput onSubmit={mockOnSubmit} />)

      const input = screen.getByRole("textbox")

      // Test missing protocol
      await user.type(input, "github.com/user/repo")
      await waitFor(() => {
        expect(screen.getByText(/add https:\/\//i)).toBeInTheDocument()
      })

      // Test incomplete URL
      await user.clear(input)
      await user.type(input, "https://github.com/user")
      await waitFor(() => {
        expect(screen.getByText(/include repository name/i)).toBeInTheDocument()
      })

      // Test non-GitHub URL
      await user.clear(input)
      await user.type(input, "https://gitlab.com/user/repo")
      await waitFor(() => {
        expect(screen.getByText(/github repository/i)).toBeInTheDocument()
      })
    })
  })

  describe("Accessibility", () => {
    it("should have proper ARIA attributes", () => {
      render(<RepositoryInput onSubmit={mockOnSubmit} />)

      const input = screen.getByRole("textbox")
      expect(input).toHaveAttribute("aria-label")
      expect(input).toHaveAttribute("aria-describedby")
    })

    it("should associate error messages with input", () => {
      render(
        <RepositoryInput
          onSubmit={mockOnSubmit}
          error="Invalid URL"
        />
      )

      const input = screen.getByRole("textbox")
      const errorElement = screen.getByRole("alert")

      expect(input).toHaveAttribute("aria-describedby")
      expect(errorElement).toHaveAttribute("id")
    })

    it("should support keyboard navigation", async () => {
      const user = userEvent.setup()

      render(<RepositoryInput onSubmit={mockOnSubmit} />)

      // Tab to input
      await user.tab()
      expect(screen.getByRole("textbox")).toHaveFocus()

      // Tab to submit button
      await user.tab()
      expect(screen.getByRole("button")).toHaveFocus()
    })
  })
})