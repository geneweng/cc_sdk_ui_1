/**
 * Diagram generation unit tests
 * These tests MUST fail initially (TDD approach)
 */

import { generateDiagram, generateMermaidSyntax, validateDiagramData } from "@/lib/diagram-generation"
import type {
  DiagramData,
  DiagramNode,
  DiagramRelationship,
  NodeType,
  RelationshipType,
  DiagramType,
} from "@/types/diagram"
import type { AnalysisOptions } from "@/types/repository"

describe("Diagram Generation", () => {
  const mockNodes: DiagramNode[] = [
    {
      id: "app",
      label: "App Component",
      type: NodeType.Component,
      filePath: "src/App.tsx",
      dependencies: ["utils", "api"],
    },
    {
      id: "utils",
      label: "Utilities",
      type: NodeType.Utility,
      filePath: "src/utils/index.ts",
      dependencies: [],
    },
    {
      id: "api",
      label: "API Client",
      type: NodeType.Service,
      filePath: "src/api/client.ts",
      dependencies: ["utils"],
    },
  ]

  const mockRelationships: DiagramRelationship[] = [
    {
      from: "app",
      to: "utils",
      type: RelationshipType.Uses,
      strength: 3,
    },
    {
      from: "app",
      to: "api",
      type: RelationshipType.Uses,
      strength: 4,
    },
    {
      from: "api",
      to: "utils",
      type: RelationshipType.Uses,
      strength: 2,
    },
  ]

  const mockAnalysisOptions: AnalysisOptions = {
    depth: 2,
    includeTests: false,
    includeDocs: false,
    includeConfig: true,
    maxFiles: 100,
  }

  describe("generateDiagram", () => {
    it("should generate a complete diagram data structure", () => {
      const diagramData = generateDiagram(
        mockNodes,
        mockRelationships,
        mockAnalysisOptions
      )

      expect(diagramData.nodes).toEqual(mockNodes)
      expect(diagramData.relationships).toEqual(mockRelationships)
      expect(diagramData.mermaidSyntax).toBeDefined()
      expect(diagramData.diagramType).toBe(DiagramType.Flowchart)
      expect(diagramData.metadata).toBeDefined()
      expect(diagramData.renderOptions).toBeDefined()
    })

    it("should generate valid mermaid syntax", () => {
      const diagramData = generateDiagram(
        mockNodes,
        mockRelationships,
        mockAnalysisOptions
      )

      expect(diagramData.mermaidSyntax).toMatch(/^flowchart/)
      expect(diagramData.mermaidSyntax).toContain("app")
      expect(diagramData.mermaidSyntax).toContain("utils")
      expect(diagramData.mermaidSyntax).toContain("api")
      expect(diagramData.mermaidSyntax).toContain("-->")
    })

    it("should include metadata with statistics", () => {
      const diagramData = generateDiagram(
        mockNodes,
        mockRelationships,
        mockAnalysisOptions
      )

      expect(diagramData.metadata.stats.totalNodes).toBe(3)
      expect(diagramData.metadata.stats.totalRelationships).toBe(3)
      expect(diagramData.metadata.stats.complexity).toBeGreaterThan(0)
      expect(diagramData.metadata.analysisOptions).toEqual(mockAnalysisOptions)
    })

    it("should detect circular dependencies", () => {
      const circularNodes: DiagramNode[] = [
        { id: "a", label: "A", type: NodeType.Module, dependencies: ["b"], filePath: "a.ts" },
        { id: "b", label: "B", type: NodeType.Module, dependencies: ["c"], filePath: "b.ts" },
        { id: "c", label: "C", type: NodeType.Module, dependencies: ["a"], filePath: "c.ts" },
      ]

      const circularRelationships: DiagramRelationship[] = [
        { from: "a", to: "b", type: RelationshipType.DependsOn, strength: 1 },
        { from: "b", to: "c", type: RelationshipType.DependsOn, strength: 1 },
        { from: "c", to: "a", type: RelationshipType.DependsOn, strength: 1 },
      ]

      const diagramData = generateDiagram(
        circularNodes,
        circularRelationships,
        mockAnalysisOptions
      )

      expect(diagramData.metadata.stats.circularDependencies).toBeGreaterThan(0)
      expect(diagramData.metadata.warnings).toContain(
        expect.stringMatching(/circular dependency/i)
      )
    })

    it("should apply dark theme by default", () => {
      const diagramData = generateDiagram(
        mockNodes,
        mockRelationships,
        mockAnalysisOptions
      )

      expect(diagramData.renderOptions.theme.isDark).toBe(true)
      expect(diagramData.renderOptions.theme.background).toMatch(/#[0-9a-f]{6}/i)
    })
  })

  describe("generateMermaidSyntax", () => {
    it("should generate valid mermaid flowchart syntax", () => {
      const syntax = generateMermaidSyntax(mockNodes, mockRelationships)

      expect(syntax).toMatch(/^flowchart TD/)
      expect(syntax).toContain("app[App Component]")
      expect(syntax).toContain("utils[Utilities]")
      expect(syntax).toContain("api[API Client]")
      expect(syntax).toContain("app --> utils")
      expect(syntax).toContain("app --> api")
      expect(syntax).toContain("api --> utils")
    })

    it("should handle different node types with appropriate shapes", () => {
      const syntax = generateMermaidSyntax(mockNodes, mockRelationships)

      // Component nodes should use rounded rectangles
      expect(syntax).toContain("app(App Component)")
      // Utility nodes should use regular rectangles
      expect(syntax).toContain("utils[Utilities]")
      // Service nodes should use circles
      expect(syntax).toContain("api((API Client))")
    })

    it("should handle empty nodes and relationships", () => {
      const syntax = generateMermaidSyntax([], [])

      expect(syntax).toBe("flowchart TD\n  %% No nodes or relationships")
    })

    it("should escape special characters in labels", () => {
      const specialNodes: DiagramNode[] = [
        {
          id: "special",
          label: "Component with \"quotes\" & symbols",
          type: NodeType.Component,
          dependencies: [],
          filePath: "special.ts",
        },
      ]

      const syntax = generateMermaidSyntax(specialNodes, [])

      expect(syntax).toContain("Component with quotes & symbols")
      expect(syntax).not.toContain('"')
    })
  })

  describe("validateDiagramData", () => {
    it("should validate correct diagram data", () => {
      const diagramData = generateDiagram(
        mockNodes,
        mockRelationships,
        mockAnalysisOptions
      )

      const validation = validateDiagramData(diagramData)

      expect(validation.isValid).toBe(true)
      expect(validation.errors).toHaveLength(0)
    })

    it("should detect invalid relationships", () => {
      const invalidRelationships: DiagramRelationship[] = [
        {
          from: "nonexistent",
          to: "utils",
          type: RelationshipType.Uses,
          strength: 1,
        },
      ]

      const diagramData = generateDiagram(
        mockNodes,
        invalidRelationships,
        mockAnalysisOptions
      )

      const validation = validateDiagramData(diagramData)

      expect(validation.isValid).toBe(false)
      expect(validation.errors).toContain(
        expect.stringMatching(/invalid relationship.*nonexistent/i)
      )
    })

    it("should detect empty mermaid syntax", () => {
      const diagramData = generateDiagram(
        mockNodes,
        mockRelationships,
        mockAnalysisOptions
      )
      diagramData.mermaidSyntax = ""

      const validation = validateDiagramData(diagramData)

      expect(validation.isValid).toBe(false)
      expect(validation.errors).toContain("Mermaid syntax is empty")
    })

    it("should detect missing required fields", () => {
      const incompleteDiagramData = {
        ...generateDiagram(mockNodes, mockRelationships, mockAnalysisOptions),
        nodes: [],
      }

      const validation = validateDiagramData(incompleteDiagramData)

      expect(validation.isValid).toBe(false)
      expect(validation.errors).toContain("No nodes found in diagram")
    })
  })
})