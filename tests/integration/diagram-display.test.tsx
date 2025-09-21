/**
 * Diagram display and interaction integration tests
 * These tests MUST fail initially (TDD approach)
 */

import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { DiagramViewer } from "@/components/diagram-viewer"
import type { DiagramData } from "@/types/diagram"

// Mock mermaid library
jest.mock("mermaid", () => ({
  initialize: jest.fn(),
  render: jest.fn().mockResolvedValue({ svg: "<svg>Mock SVG</svg>" }),
  mermaidAPI: {
    render: jest.fn().mockResolvedValue("<svg>Mock SVG</svg>"),
  },
}))

describe("Diagram Display Integration", () => {
  const mockDiagramData: DiagramData = {
    mermaidSyntax: "flowchart TD\n  A[Component A] --> B[Service B]\n  B --> C[Utility C]",
    diagramType: "flowchart",
    nodes: [
      {
        id: "A",
        label: "Component A",
        type: "component",
        filePath: "src/components/A.tsx",
        dependencies: ["B"],
      },
      {
        id: "B",
        label: "Service B",
        type: "service",
        filePath: "src/services/B.ts",
        dependencies: ["C"],
      },
      {
        id: "C",
        label: "Utility C",
        type: "utility",
        filePath: "src/utils/C.ts",
        dependencies: [],
      },
    ],
    relationships: [
      { from: "A", to: "B", type: "uses", strength: 3 },
      { from: "B", to: "C", type: "uses", strength: 2 },
    ],
    metadata: {
      generatedAt: new Date(),
      analysisOptions: { depth: 2, includeTests: false, includeDocs: false, includeConfig: true, maxFiles: 100 },
      stats: {
        totalNodes: 3,
        totalRelationships: 2,
        complexity: 2,
        depth: 2,
        circularDependencies: 0,
      },
    },
    renderOptions: {
      theme: {
        primary: "#3b82f6",
        secondary: "#8b5cf6",
        background: "#0f172a",
        text: "#f8fafc",
        accent: "#06b6d4",
        isDark: true,
      },
      layout: {
        direction: "TD",
        spacing: 50,
        nodeSize: "medium",
        showLabels: true,
        groupSimilar: false,
      },
      styling: {
        nodeShape: "rect",
        edgeStyle: "solid",
        colors: {
          component: "#3b82f6",
          service: "#8b5cf6",
          utility: "#06b6d4",
        },
        fontSize: 14,
        lineWidth: 2,
      },
      interactions: {
        zoom: true,
        pan: true,
        clickable: true,
        tooltip: true,
        highlight: true,
      },
    },
  }

  const mockOnNodeClick = jest.fn()
  const mockOnRelationshipClick = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe("DiagramViewer Component", () => {
    it("should render diagram container", () => {
      render(
        <DiagramViewer
          diagram={mockDiagramData}
          onNodeClick={mockOnNodeClick}
          onRelationshipClick={mockOnRelationshipClick}
        />
      )

      expect(screen.getByTestId("diagram-viewer")).toBeInTheDocument()
      expect(screen.getByTestId("diagram-container")).toBeInTheDocument()
    })

    it("should initialize mermaid with dark theme", async () => {
      const mermaid = require("mermaid")

      render(<DiagramViewer diagram={mockDiagramData} />)

      await waitFor(() => {
        expect(mermaid.initialize).toHaveBeenCalledWith(
          expect.objectContaining({
            theme: "dark",
            themeVariables: expect.objectContaining({
              primaryColor: "#3b82f6",
              background: "#0f172a",
              primaryTextColor: "#f8fafc",
            }),
          })
        )
      })
    })

    it("should render mermaid diagram", async () => {
      const mermaid = require("mermaid")

      render(<DiagramViewer diagram={mockDiagramData} />)

      await waitFor(() => {
        expect(mermaid.render).toHaveBeenCalledWith(
          expect.any(String),
          mockDiagramData.mermaidSyntax
        )
      })

      expect(screen.getByTestId("mermaid-diagram")).toBeInTheDocument()
    })

    it("should handle diagram rendering errors", async () => {
      const mermaid = require("mermaid")
      mermaid.render.mockRejectedValueOnce(new Error("Invalid syntax"))

      render(<DiagramViewer diagram={mockDiagramData} />)

      await waitFor(() => {
        expect(screen.getByText(/error rendering diagram/i)).toBeInTheDocument()
        expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument()
      })
    })

    it("should support zoom controls", async () => {
      const user = userEvent.setup()

      render(<DiagramViewer diagram={mockDiagramData} />)

      await waitFor(() => {
        expect(screen.getByTestId("mermaid-diagram")).toBeInTheDocument()
      })

      const zoomInButton = screen.getByRole("button", { name: /zoom in/i })
      const zoomOutButton = screen.getByRole("button", { name: /zoom out/i })
      const resetZoomButton = screen.getByRole("button", { name: /reset zoom/i })

      expect(zoomInButton).toBeInTheDocument()
      expect(zoomOutButton).toBeInTheDocument()
      expect(resetZoomButton).toBeInTheDocument()

      await user.click(zoomInButton)
      // Should increase zoom level
      expect(screen.getByText(/125%/)).toBeInTheDocument()

      await user.click(zoomOutButton)
      // Should decrease zoom level
      expect(screen.getByText(/100%/)).toBeInTheDocument()

      await user.click(resetZoomButton)
      // Should reset to default zoom
      expect(screen.getByText(/100%/)).toBeInTheDocument()
    })

    it("should support panning with mouse", async () => {
      const user = userEvent.setup()

      render(<DiagramViewer diagram={mockDiagramData} />)

      const diagramContainer = screen.getByTestId("diagram-container")

      // Simulate mouse drag for panning
      await user.pointer([
        { target: diagramContainer, coords: { x: 100, y: 100 } },
        { keys: "[MouseLeft>]", coords: { x: 150, y: 150 } },
        { keys: "[/MouseLeft]" },
      ])

      // Should update transform
      expect(diagramContainer).toHaveStyle("transform: translate(50px, 50px)")
    })

    it("should handle node click events", async () => {
      const user = userEvent.setup()

      render(
        <DiagramViewer
          diagram={mockDiagramData}
          onNodeClick={mockOnNodeClick}
        />
      )

      await waitFor(() => {
        expect(screen.getByTestId("mermaid-diagram")).toBeInTheDocument()
      })

      // Mock node elements
      const nodeA = screen.getByTestId("node-A")
      await user.click(nodeA)

      expect(mockOnNodeClick).toHaveBeenCalledWith("A")
    })

    it("should show node tooltips on hover", async () => {
      const user = userEvent.setup()

      render(<DiagramViewer diagram={mockDiagramData} />)

      await waitFor(() => {
        expect(screen.getByTestId("mermaid-diagram")).toBeInTheDocument()
      })

      const nodeA = screen.getByTestId("node-A")
      await user.hover(nodeA)

      await waitFor(() => {
        expect(screen.getByRole("tooltip")).toBeInTheDocument()
        expect(screen.getByText("Component A")).toBeInTheDocument()
        expect(screen.getByText("src/components/A.tsx")).toBeInTheDocument()
      })
    })

    it("should handle relationship click events", async () => {
      const user = userEvent.setup()

      render(
        <DiagramViewer
          diagram={mockDiagramData}
          onRelationshipClick={mockOnRelationshipClick}
        />
      )

      await waitFor(() => {
        expect(screen.getByTestId("mermaid-diagram")).toBeInTheDocument()
      })

      const relationshipAB = screen.getByTestId("relationship-A-B")
      await user.click(relationshipAB)

      expect(mockOnRelationshipClick).toHaveBeenCalledWith(
        expect.objectContaining({
          from: "A",
          to: "B",
          type: "uses",
        })
      )
    })

    it("should support keyboard navigation", async () => {
      const user = userEvent.setup()

      render(
        <DiagramViewer
          diagram={mockDiagramData}
          onNodeClick={mockOnNodeClick}
        />
      )

      const diagramContainer = screen.getByTestId("diagram-container")
      await user.click(diagramContainer)

      // Navigate with arrow keys
      await user.keyboard("{ArrowRight}")
      expect(screen.getByTestId("node-A")).toHaveClass("focused")

      await user.keyboard("{ArrowDown}")
      expect(screen.getByTestId("node-B")).toHaveClass("focused")

      // Select with Enter
      await user.keyboard("{Enter}")
      expect(mockOnNodeClick).toHaveBeenCalledWith("B")
    })

    it("should support fullscreen mode", async () => {
      const user = userEvent.setup()

      render(<DiagramViewer diagram={mockDiagramData} />)

      const fullscreenButton = screen.getByRole("button", { name: /fullscreen/i })
      await user.click(fullscreenButton)

      await waitFor(() => {
        expect(screen.getByTestId("diagram-viewer")).toHaveClass("fullscreen")
      })

      // Press Escape to exit fullscreen
      await user.keyboard("{Escape}")

      await waitFor(() => {
        expect(screen.getByTestId("diagram-viewer")).not.toHaveClass("fullscreen")
      })
    })

    it("should export diagram in different formats", async () => {
      const user = userEvent.setup()

      render(<DiagramViewer diagram={mockDiagramData} />)

      const exportButton = screen.getByRole("button", { name: /export/i })
      await user.click(exportButton)

      const exportMenu = screen.getByRole("menu")
      expect(exportMenu).toBeInTheDocument()

      const svgOption = screen.getByRole("menuitem", { name: /svg/i })
      const pngOption = screen.getByRole("menuitem", { name: /png/i })
      const pdfOption = screen.getByRole("menuitem", { name: /pdf/i })

      expect(svgOption).toBeInTheDocument()
      expect(pngOption).toBeInTheDocument()
      expect(pdfOption).toBeInTheDocument()

      await user.click(svgOption)
      // Should trigger download
      expect(screen.getByText(/download started/i)).toBeInTheDocument()
    })

    it("should show diagram statistics", () => {
      render(<DiagramViewer diagram={mockDiagramData} />)

      expect(screen.getByText("3 nodes")).toBeInTheDocument()
      expect(screen.getByText("2 relationships")).toBeInTheDocument()
      expect(screen.getByText("Complexity: 2")).toBeInTheDocument()
      expect(screen.getByText("Depth: 2")).toBeInTheDocument()
    })

    it("should highlight related nodes on selection", async () => {
      const user = userEvent.setup()

      render(<DiagramViewer diagram={mockDiagramData} />)

      await waitFor(() => {
        expect(screen.getByTestId("mermaid-diagram")).toBeInTheDocument()
      })

      const nodeA = screen.getByTestId("node-A")
      await user.click(nodeA)

      // Should highlight connected nodes
      expect(screen.getByTestId("node-B")).toHaveClass("highlighted")
      expect(screen.getByTestId("relationship-A-B")).toHaveClass("highlighted")
    })

    it("should support minimap for large diagrams", () => {
      const largeDiagramData = {
        ...mockDiagramData,
        metadata: {
          ...mockDiagramData.metadata,
          stats: {
            ...mockDiagramData.metadata.stats,
            totalNodes: 50,
          },
        },
      }

      render(<DiagramViewer diagram={largeDiagramData} />)

      expect(screen.getByTestId("diagram-minimap")).toBeInTheDocument()
    })

    it("should handle responsive layout", () => {
      // Mock mobile viewport
      global.innerWidth = 375
      global.innerHeight = 667

      render(<DiagramViewer diagram={mockDiagramData} />)

      const diagramViewer = screen.getByTestId("diagram-viewer")
      expect(diagramViewer).toHaveClass("mobile-layout")

      // Touch-friendly controls should be visible
      expect(screen.getByTestId("touch-controls")).toBeInTheDocument()
    })
  })

  describe("Accessibility", () => {
    it("should have proper ARIA attributes", () => {
      render(<DiagramViewer diagram={mockDiagramData} />)

      const diagramContainer = screen.getByTestId("diagram-container")
      expect(diagramContainer).toHaveAttribute("role", "img")
      expect(diagramContainer).toHaveAttribute("aria-label")
    })

    it("should provide alternative text for diagram", () => {
      render(<DiagramViewer diagram={mockDiagramData} />)

      const altText = screen.getByText(/architecture diagram showing 3 components/i)
      expect(altText).toBeInTheDocument()
    })

    it("should support screen reader navigation", async () => {
      const user = userEvent.setup()

      render(<DiagramViewer diagram={mockDiagramData} />)

      // Should announce diagram structure
      expect(screen.getByText(/navigation landmark/i)).toBeInTheDocument()

      // Should provide node list for screen readers
      const nodeList = screen.getByRole("list", { name: /diagram nodes/i })
      expect(nodeList).toBeInTheDocument()

      const nodeItems = screen.getAllByRole("listitem")
      expect(nodeItems).toHaveLength(3)
    })
  })
})