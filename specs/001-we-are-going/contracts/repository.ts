/**
 * Repository Analysis Contracts
 * TypeScript interfaces for repository-related operations
 */

// Base Repository Information
export interface Repository {
  url: string;
  owner: string;
  name: string;
  branch: string;
  isPrivate: boolean;
  language?: string;
  size?: number;
  lastUpdated?: Date;
}

// Repository Validation
export interface RepositoryValidationResult {
  isValid: boolean;
  repository?: Repository;
  error?: string;
  suggestions?: string[];
}

// Repository Analysis Request
export interface RepositoryAnalysisRequest {
  repository: Repository;
  options?: AnalysisOptions;
}

export interface AnalysisOptions {
  depth: number; // 1-3
  includeTests: boolean;
  includeDocs: boolean;
  includeConfig: boolean;
  maxFiles: number; // 10-500
  focusAreas?: string[];
}

// Analysis Status Tracking
export interface AnalysisRequest {
  id: string;
  repository: Repository;
  options: AnalysisOptions;
  status: AnalysisStatus;
  createdAt: Date;
  completedAt?: Date;
  error?: string;
  progress?: AnalysisProgress;
}

export enum AnalysisStatus {
  Created = 'created',
  Validating = 'validating',
  Processing = 'processing',
  Completed = 'completed',
  Failed = 'failed',
  Retrying = 'retrying'
}

export interface AnalysisProgress {
  phase: string;
  filesProcessed: number;
  totalFiles: number;
  percentage: number;
  currentFile?: string;
}