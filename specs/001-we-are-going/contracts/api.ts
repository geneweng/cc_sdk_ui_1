/**
 * External API Contracts
 * TypeScript interfaces for external service integrations
 */

// GitHub API Integration
export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  owner: GitHubOwner;
  private: boolean;
  html_url: string;
  description?: string;
  language?: string;
  size: number;
  default_branch: string;
  created_at: string;
  updated_at: string;
  pushed_at: string;
}

export interface GitHubOwner {
  login: string;
  id: number;
  avatar_url: string;
  type: 'User' | 'Organization';
}

export interface GitHubContent {
  name: string;
  path: string;
  sha: string;
  size: number;
  url: string;
  html_url: string;
  git_url: string;
  download_url?: string;
  type: 'file' | 'dir';
  content?: string; // Base64 encoded for files
  encoding?: string;
}

export interface GitHubTree {
  sha: string;
  url: string;
  tree: GitHubTreeItem[];
  truncated: boolean;
}

export interface GitHubTreeItem {
  path: string;
  mode: string;
  type: 'blob' | 'tree';
  sha: string;
  size?: number;
  url: string;
}

// Claude Code SDK Integration
export interface ClaudeAnalysisRequest {
  repositoryUrl: string;
  analysisType: 'architecture' | 'dependencies' | 'components';
  options: ClaudeAnalysisOptions;
}

export interface ClaudeAnalysisOptions {
  includeComments: boolean;
  analyzeTests: boolean;
  maxDepth: number;
  focusFiles?: string[];
  excludePatterns?: string[];
}

export interface ClaudeAnalysisResponse {
  success: boolean;
  data?: ClaudeAnalysisData;
  error?: ClaudeError;
  metadata: ClaudeMetadata;
}

export interface ClaudeAnalysisData {
  architecture: ArchitectureInsight[];
  dependencies: DependencyInsight[];
  components: ComponentInsight[];
  recommendations: string[];
}

export interface ArchitectureInsight {
  type: 'pattern' | 'structure' | 'organization';
  description: string;
  confidence: number;
  evidence: string[];
  suggestions?: string[];
}

export interface DependencyInsight {
  from: string;
  to: string;
  type: 'import' | 'require' | 'reference';
  strength: number;
  filePath: string;
  lineNumber?: number;
}

export interface ComponentInsight {
  name: string;
  type: 'component' | 'service' | 'utility' | 'config';
  filePath: string;
  responsibilities: string[];
  interfaces: InterfaceDefinition[];
  complexity: number;
}

export interface InterfaceDefinition {
  name: string;
  type: 'props' | 'api' | 'config';
  properties: PropertyDefinition[];
}

export interface PropertyDefinition {
  name: string;
  type: string;
  required: boolean;
  description?: string;
}

export interface ClaudeError {
  code: string;
  message: string;
  details?: string;
  retryable: boolean;
}

export interface ClaudeMetadata {
  requestId: string;
  timestamp: string;
  processingTime: number;
  tokensUsed: number;
  rateLimit: RateLimitInfo;
}

// Context7 MCP Integration
export interface MCPRequest {
  method: string;
  params: Record<string, any>;
  id: string;
}

export interface MCPResponse {
  result?: any;
  error?: MCPError;
  id: string;
}

export interface MCPError {
  code: number;
  message: string;
  data?: any;
}

export interface MCPConnection {
  connected: boolean;
  capabilities: string[];
  version: string;
}

// Rate Limiting
export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
  retryAfter?: number;
}

export interface RateLimitStrategy {
  maxRetries: number;
  backoffMultiplier: number;
  maxBackoffTime: number;
  jitterFactor: number;
}

// API Response Wrappers
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  metadata?: ResponseMetadata;
}

export interface ApiError {
  code: string;
  message: string;
  details?: string;
  timestamp: string;
  retryable: boolean;
  suggestedAction?: string;
}

export interface ResponseMetadata {
  requestId: string;
  timestamp: string;
  duration: number;
  cached: boolean;
  rateLimit?: RateLimitInfo;
}