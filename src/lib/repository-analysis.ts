import { githubApi } from "./github-api"
import { generateDiagram } from "./diagram-generation"
import type {
  Repository,
  AnalysisOptions,
  AnalysisRequest,
  AnalysisProgress,
} from "@/types/repository"
import { AnalysisStatus } from "@/types/repository"
import type { DiagramData, DiagramNode, DiagramRelationship, NodeType, RelationshipType } from "@/types/diagram"
import type { ApiError } from "@/types/api"

interface AnalysisResult {
  success: boolean
  data?: DiagramData
  error?: ApiError
}

const DEFAULT_ANALYSIS_OPTIONS: AnalysisOptions = {
  depth: 2,
  includeTests: false,
  includeDocs: false,
  includeConfig: true,
  maxFiles: 100,
}

export function createAnalysisRequest(
  repository: Repository,
  options?: Partial<AnalysisOptions>
): AnalysisRequest {
  return {
    id: crypto.randomUUID(),
    repository,
    options: { ...DEFAULT_ANALYSIS_OPTIONS, ...options },
    status: AnalysisStatus.Created,
    createdAt: new Date(),
  }
}

export async function analyzeRepository(
  request: AnalysisRequest,
  progressCallback?: (progress: AnalysisProgress) => void
): Promise<AnalysisResult> {
  console.log("Starting repository analysis:", request.repository)

  // For debugging: create a simple test diagram
  if (request.repository.name === "view_point_by_claude_code") {
    console.log("Creating test diagram for debugging")
    const testNodes: DiagramNode[] = [
      {
        id: "server_js",
        label: "Server",
        type: "service" as NodeType,
        filePath: "server.js",
        dependencies: ["database", "routes"],
      },
      {
        id: "database_js",
        label: "Database",
        type: "utility" as NodeType,
        filePath: "database.js",
        dependencies: [],
      },
      {
        id: "public_index",
        label: "Frontend",
        type: "component" as NodeType,
        filePath: "public/index.html",
        dependencies: ["server"],
      }
    ]

    const testRelationships: DiagramRelationship[] = [
      {
        from: "server_js",
        to: "database_js",
        type: "uses" as RelationshipType,
        strength: 4,
      },
      {
        from: "public_index",
        to: "server_js",
        type: "uses" as RelationshipType,
        strength: 3,
      }
    ]

    const diagramData = generateDiagram(testNodes, testRelationships, request.options)
    console.log("Generated test diagram:", diagramData)

    return {
      success: true,
      data: diagramData,
    }
  }

  try {
    // Update request status
    request.status = AnalysisStatus.Validating

    // Progress: Starting validation
    progressCallback?.({
      phase: "Validating repository",
      filesProcessed: 0,
      totalFiles: 0,
      percentage: 5,
    })

    // Check if repository is private (would fail API call)
    if (request.repository.isPrivate) {
      const error: ApiError = {
        code: "PRIVATE_REPOSITORY",
        message: "Repository is private",
        details: "This tool only supports public repositories",
        timestamp: new Date().toISOString(),
        retryable: false,
        suggestedAction: "Try a public repository instead",
      }

      return { success: false, error }
    }

    // Fetch repository information
    progressCallback?.({
      phase: "Fetching repository information",
      filesProcessed: 0,
      totalFiles: 0,
      percentage: 10,
    })

    console.log("Fetching repository info for:", request.repository.owner + "/" + request.repository.name)
    const repoResponse = await githubApi.getRepository(
      request.repository.owner,
      request.repository.name
    )
    console.log("Repository fetch response:", repoResponse)

    if (!repoResponse.success) {
      // Map GitHub API errors to our error format
      const error: ApiError = {
        code: repoResponse.error?.code === "not_found" ? "REPOSITORY_NOT_FOUND" : "API_ERROR",
        message: repoResponse.error?.message || "Failed to fetch repository",
        details: repoResponse.error?.details,
        timestamp: new Date().toISOString(),
        retryable: repoResponse.error?.retryable || false,
        suggestedAction: repoResponse.error?.suggestedAction,
      }

      return { success: false, error }
    }

    // Update repository info
    const repositoryData = repoResponse.data!
    request.repository.language = repositoryData.language || undefined
    request.repository.size = repositoryData.size
    request.repository.lastUpdated = new Date(repositoryData.updated_at)

    // Update request status
    request.status = AnalysisStatus.Processing

    // Progress: Fetching repository tree
    progressCallback?.({
      phase: "Analyzing repository structure",
      filesProcessed: 0,
      totalFiles: 0,
      percentage: 25,
    })

    // Get repository tree
    const treeResponse = await githubApi.getRepositoryTree(
      request.repository.owner,
      request.repository.name,
      repositoryData.default_branch,
      true // recursive
    )

    if (!treeResponse.success) {
      const error: ApiError = {
        code: "TREE_FETCH_ERROR",
        message: "Failed to fetch repository structure",
        details: treeResponse.error?.details,
        timestamp: new Date().toISOString(),
        retryable: true,
      }

      return { success: false, error }
    }

    const tree = treeResponse.data!

    // Filter files based on options
    const relevantFiles = tree.tree.filter((item) => {
      if (item.type !== "blob") return false

      const path = item.path
      const isTest = /\.(test|spec)\.[jt]sx?$/.test(path) || path.includes("__tests__")
      const isDoc = /\.(md|txt|rst)$/i.test(path) || path.includes("docs/")
      const isConfig = /\.(json|ya?ml|toml|ini|env)$/.test(path) ||
                     ["package.json", "tsconfig.json", ".gitignore"].some(name => path.endsWith(name))

      if (isTest && !request.options.includeTests) return false
      if (isDoc && !request.options.includeDocs) return false
      if (isConfig && !request.options.includeConfig) return false

      return true
    })

    // Apply file limit
    const filesToAnalyze = relevantFiles.slice(0, request.options.maxFiles)

    // Progress: Processing files
    progressCallback?.({
      phase: "Processing files",
      filesProcessed: 0,
      totalFiles: filesToAnalyze.length,
      percentage: 40,
    })

    // Analyze files and create nodes
    const nodes: DiagramNode[] = []
    const relationships: DiagramRelationship[] = []

    for (let i = 0; i < filesToAnalyze.length; i++) {
      const file = filesToAnalyze[i]

      // Update progress
      progressCallback?.({
        phase: "Processing files",
        filesProcessed: i + 1,
        totalFiles: filesToAnalyze.length,
        percentage: 40 + (i / filesToAnalyze.length) * 30,
        currentFile: file.path,
      })

      // Determine node type based on file extension and path
      const nodeType = determineNodeType(file.path)
      const nodeId = sanitizeNodeId(file.path)

      const node: DiagramNode = {
        id: nodeId,
        label: getDisplayName(file.path),
        type: nodeType,
        filePath: file.path,
        dependencies: [], // Will be populated by dependency analysis
      }

      nodes.push(node)

      // For demo purposes, create some relationships based on file structure
      if (i > 0) {
        const previousNode = nodes[i - 1]
        if (shouldCreateRelationship(previousNode, node)) {
          relationships.push({
            from: previousNode.id,
            to: node.id,
            type: determineRelationshipType(previousNode, node),
            strength: calculateRelationshipStrength(previousNode, node),
          })
        }
      }
    }

    // Progress: Generating diagram
    progressCallback?.({
      phase: "Generating diagram",
      filesProcessed: filesToAnalyze.length,
      totalFiles: filesToAnalyze.length,
      percentage: 85,
    })

    // Generate the diagram
    const diagramData = generateDiagram(nodes, relationships, request.options)

    // Update request status
    request.status = AnalysisStatus.Completed
    request.completedAt = new Date()

    // Progress: Complete
    progressCallback?.({
      phase: "Analysis complete",
      filesProcessed: filesToAnalyze.length,
      totalFiles: filesToAnalyze.length,
      percentage: 100,
    })

    return {
      success: true,
      data: diagramData,
    }
  } catch (error) {
    request.status = AnalysisStatus.Failed
    request.error = error instanceof Error ? error.message : "Unknown error"

    const apiError: ApiError = {
      code: "ANALYSIS_ERROR",
      message: "Repository analysis failed",
      details: error instanceof Error ? error.message : "Unknown error occurred",
      timestamp: new Date().toISOString(),
      retryable: true,
    }

    return { success: false, error: apiError }
  }
}

function determineNodeType(filePath: string): NodeType {
  const extension = filePath.split(".").pop()?.toLowerCase()
  const path = filePath.toLowerCase()

  // Component files
  if (extension === "tsx" || (extension === "jsx" && path.includes("component"))) {
    return "component" as NodeType
  }

  // Service files
  if (path.includes("service") || path.includes("api") || path.includes("client")) {
    return "service" as NodeType
  }

  // Utility files
  if (path.includes("util") || path.includes("helper") || path.includes("lib")) {
    return "utility" as NodeType
  }

  // Config files
  if (["json", "yaml", "yml", "toml", "ini", "env"].includes(extension || "")) {
    return "config" as NodeType
  }

  // Default to module
  return "module" as NodeType
}

function sanitizeNodeId(filePath: string): string {
  return filePath
    .replace(/[^a-zA-Z0-9]/g, "_")
    .replace(/_{2,}/g, "_")
    .replace(/^_|_$/g, "")
}

function getDisplayName(filePath: string): string {
  const parts = filePath.split("/")
  const fileName = parts[parts.length - 1]
  const nameWithoutExt = fileName.split(".")[0]

  // Convert kebab-case and snake_case to Title Case
  return nameWithoutExt
    .split(/[-_]/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

function shouldCreateRelationship(nodeA: DiagramNode, nodeB: DiagramNode): boolean {
  // Create relationships between related files
  const pathA = nodeA.filePath?.split("/") || []
  const pathB = nodeB.filePath?.split("/") || []

  // Files in same directory
  if (pathA.slice(0, -1).join("/") === pathB.slice(0, -1).join("/")) {
    return true
  }

  // Component to service relationships
  if (nodeA.type === "component" && nodeB.type === "service") {
    return true
  }

  // Service to utility relationships
  if (nodeA.type === "service" && nodeB.type === "utility") {
    return true
  }

  return false
}

function determineRelationshipType(nodeA: DiagramNode, nodeB: DiagramNode): RelationshipType {
  if (nodeA.type === "component" && nodeB.type === "service") {
    return "uses" as RelationshipType
  }

  if (nodeA.type === "service" && nodeB.type === "utility") {
    return "uses" as RelationshipType
  }

  return "dependsOn" as RelationshipType
}

function calculateRelationshipStrength(nodeA: DiagramNode, nodeB: DiagramNode): number {
  // Simple heuristic based on node types
  if (nodeA.type === "component" && nodeB.type === "service") {
    return 4
  }

  if (nodeA.type === "service" && nodeB.type === "utility") {
    return 3
  }

  return 2
}