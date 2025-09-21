import type {
  DiagramData,
  DiagramNode,
  DiagramRelationship,
  DiagramType,
  DiagramMetadata,
  DiagramStats,
  RenderOptions,
  NodeType,
} from "@/types/diagram"
import type { AnalysisOptions } from "@/types/repository"

interface ValidationResult {
  isValid: boolean
  errors: string[]
}

export function generateDiagram(
  nodes: DiagramNode[],
  relationships: DiagramRelationship[],
  analysisOptions: AnalysisOptions
): DiagramData {
  // Generate mermaid syntax
  const mermaidSyntax = generateMermaidSyntax(nodes, relationships)

  // Calculate diagram statistics
  const stats = calculateDiagramStats(nodes, relationships)

  // Generate metadata
  const metadata: DiagramMetadata = {
    generatedAt: new Date(),
    analysisOptions,
    stats,
    warnings: [],
    recommendations: [],
  }

  // Detect circular dependencies
  const circularDeps = detectCircularDependencies(nodes, relationships)
  if (circularDeps > 0) {
    metadata.warnings?.push(`Found ${circularDeps} circular dependencies`)
    metadata.recommendations?.push("Consider refactoring to reduce circular dependencies")
  }

  // Add complexity warnings
  if (stats.complexity > 10) {
    metadata.warnings?.push("High complexity detected")
    metadata.recommendations?.push("Consider breaking down large components")
  }

  // Generate render options with dark theme
  const renderOptions = generateRenderOptions()

  return {
    mermaidSyntax,
    diagramType: "flowchart" as DiagramType,
    nodes,
    relationships,
    metadata,
    renderOptions,
  }
}

export function generateMermaidSyntax(
  nodes: DiagramNode[],
  relationships: DiagramRelationship[]
): string {
  if (nodes.length === 0) {
    return "flowchart TD\n  %% No nodes or relationships"
  }

  let syntax = "flowchart TD\n"

  // Add nodes with appropriate shapes based on type
  for (const node of nodes) {
    const nodeId = node.id
    const label = escapeLabel(node.label)
    const shape = getNodeShape(node.type)

    syntax += `  ${nodeId}${shape.start}${label}${shape.end}\n`
  }

  // Add relationships
  for (const rel of relationships) {
    const arrow = getRelationshipArrow(rel.type, rel.strength)
    const label = rel.label ? `|${escapeLabel(rel.label)}|` : ""

    syntax += `  ${rel.from} ${arrow.start}${label}${arrow.end} ${rel.to}\n`
  }

  // Add styling for dark theme
  syntax += "\n  %% Dark theme styling\n"
  syntax += "  classDef component fill:#3b82f6,stroke:#1e40af,stroke-width:2px,color:#ffffff\n"
  syntax += "  classDef service fill:#8b5cf6,stroke:#7c3aed,stroke-width:2px,color:#ffffff\n"
  syntax += "  classDef utility fill:#06b6d4,stroke:#0891b2,stroke-width:2px,color:#ffffff\n"
  syntax += "  classDef config fill:#f59e0b,stroke:#d97706,stroke-width:2px,color:#ffffff\n"
  syntax += "  classDef module fill:#10b981,stroke:#059669,stroke-width:2px,color:#ffffff\n"
  syntax += "  classDef external fill:#ef4444,stroke:#dc2626,stroke-width:2px,color:#ffffff\n"

  // Apply classes to nodes
  for (const node of nodes) {
    syntax += `  class ${node.id} ${node.type}\n`
  }

  return syntax
}

export function validateDiagramData(diagramData: DiagramData): ValidationResult {
  const errors: string[] = []

  // Check mermaid syntax
  if (!diagramData.mermaidSyntax || diagramData.mermaidSyntax.trim().length === 0) {
    errors.push("Mermaid syntax is empty")
  }

  // Check nodes
  if (diagramData.nodes.length === 0) {
    errors.push("No nodes found in diagram")
  }

  // Validate relationships reference existing nodes
  const nodeIds = new Set(diagramData.nodes.map(n => n.id))
  for (const rel of diagramData.relationships) {
    if (!nodeIds.has(rel.from)) {
      errors.push(`Invalid relationship: node '${rel.from}' does not exist`)
    }
    if (!nodeIds.has(rel.to)) {
      errors.push(`Invalid relationship: node '${rel.to}' does not exist`)
    }
  }

  // Check for duplicate node IDs
  const seenIds = new Set<string>()
  for (const node of diagramData.nodes) {
    if (seenIds.has(node.id)) {
      errors.push(`Duplicate node ID: ${node.id}`)
    }
    seenIds.add(node.id)
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

function calculateDiagramStats(
  nodes: DiagramNode[],
  relationships: DiagramRelationship[]
): DiagramStats {
  // Calculate complexity based on nodes and relationships
  const complexity = Math.ceil((nodes.length + relationships.length * 1.5) / 10)

  // Calculate depth (max path length)
  const depth = calculateMaxDepth(nodes, relationships)

  // Count circular dependencies
  const circularDependencies = detectCircularDependencies(nodes, relationships)

  return {
    totalNodes: nodes.length,
    totalRelationships: relationships.length,
    complexity,
    depth,
    circularDependencies,
  }
}

function calculateMaxDepth(
  nodes: DiagramNode[],
  relationships: DiagramRelationship[]
): number {
  // Build adjacency list
  const graph = new Map<string, string[]>()
  for (const node of nodes) {
    graph.set(node.id, [])
  }
  for (const rel of relationships) {
    const neighbors = graph.get(rel.from) || []
    neighbors.push(rel.to)
    graph.set(rel.from, neighbors)
  }

  // Find longest path using DFS
  let maxDepth = 0
  const visited = new Set<string>()

  function dfs(nodeId: string, depth: number): void {
    if (visited.has(nodeId)) return

    visited.add(nodeId)
    maxDepth = Math.max(maxDepth, depth)

    const neighbors = graph.get(nodeId) || []
    for (const neighbor of neighbors) {
      dfs(neighbor, depth + 1)
    }

    visited.delete(nodeId)
  }

  for (const node of nodes) {
    dfs(node.id, 1)
  }

  return maxDepth
}

function detectCircularDependencies(
  nodes: DiagramNode[],
  relationships: DiagramRelationship[]
): number {
  // Build adjacency list
  const graph = new Map<string, string[]>()
  for (const node of nodes) {
    graph.set(node.id, [])
  }
  for (const rel of relationships) {
    const neighbors = graph.get(rel.from) || []
    neighbors.push(rel.to)
    graph.set(rel.from, neighbors)
  }

  // Detect cycles using DFS
  const visited = new Set<string>()
  const recursionStack = new Set<string>()
  let cycleCount = 0

  function hasCycle(nodeId: string): boolean {
    if (recursionStack.has(nodeId)) {
      cycleCount++
      return true
    }

    if (visited.has(nodeId)) return false

    visited.add(nodeId)
    recursionStack.add(nodeId)

    const neighbors = graph.get(nodeId) || []
    for (const neighbor of neighbors) {
      if (hasCycle(neighbor)) {
        return true
      }
    }

    recursionStack.delete(nodeId)
    return false
  }

  for (const node of nodes) {
    if (!visited.has(node.id)) {
      hasCycle(node.id)
    }
  }

  return cycleCount
}

function generateRenderOptions(): RenderOptions {
  return {
    theme: {
      primary: "#3b82f6",
      secondary: "#8b5cf6",
      background: "#0f172a",
      text: "#f8fafc",
      accent: "#06b6d4",
      isDark: true,
    },
    layout: {
      direction: "TB",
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
        config: "#f59e0b",
        module: "#10b981",
        external: "#ef4444",
        database: "#8b5cf6",
        api: "#06b6d4",
      } as Record<NodeType, string>,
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
  }
}

function getNodeShape(nodeType: NodeType): { start: string; end: string } {
  switch (nodeType) {
    case "component":
      return { start: "(", end: ")" } // Rounded rectangle
    case "service":
      return { start: "((", end: "))" } // Circle
    case "utility":
      return { start: "[", end: "]" } // Rectangle
    case "config":
      return { start: "{", end: "}" } // Diamond
    case "external":
      return { start: "[[", end: "]]" } // Subroutine
    default:
      return { start: "[", end: "]" } // Default rectangle
  }
}

function getRelationshipArrow(type: string, strength: number): { start: string; end: string } {
  // Thicker arrows for stronger relationships
  const thickness = strength > 3 ? "==>" : "-->"

  switch (type) {
    case "extends":
      return { start: "-.", end: ".->>" }
    case "implements":
      return { start: "-.", end: ".->" }
    case "configures":
      return { start: "=", end: "=>" }
    default:
      return { start: "", end: thickness }
  }
}

function escapeLabel(label: string): string {
  // Escape special characters for mermaid
  return label
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/&/g, "&amp;")
}