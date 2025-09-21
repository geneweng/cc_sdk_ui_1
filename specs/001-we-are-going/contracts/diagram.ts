/**
 * Diagram Data Contracts
 * TypeScript interfaces for diagram generation and rendering
 */

// Main Diagram Data Structure
export interface DiagramData {
  mermaidSyntax: string;
  diagramType: DiagramType;
  nodes: DiagramNode[];
  relationships: DiagramRelationship[];
  metadata: DiagramMetadata;
  renderOptions: RenderOptions;
}

export enum DiagramType {
  Flowchart = 'flowchart',
  Graph = 'graph',
  ClassDiagram = 'classDiagram',
  ComponentDiagram = 'componentDiagram'
}

// Diagram Components
export interface DiagramNode {
  id: string;
  label: string;
  type: NodeType;
  filePath?: string;
  dependencies: string[];
  description?: string;
  metadata?: NodeMetadata;
}

export enum NodeType {
  Module = 'module',
  Component = 'component',
  Service = 'service',
  Utility = 'utility',
  Config = 'config',
  External = 'external',
  Database = 'database',
  API = 'api'
}

export interface NodeMetadata {
  linesOfCode?: number;
  complexity?: number;
  testCoverage?: number;
  lastModified?: Date;
  authors?: string[];
}

// Diagram Relationships
export interface DiagramRelationship {
  from: string;
  to: string;
  type: RelationshipType;
  label?: string;
  strength: number; // 1-5
  metadata?: RelationshipMetadata;
}

export enum RelationshipType {
  Imports = 'imports',
  Extends = 'extends',
  Implements = 'implements',
  Uses = 'uses',
  Configures = 'configures',
  Contains = 'contains',
  DependsOn = 'dependsOn'
}

export interface RelationshipMetadata {
  frequency?: number;
  importance?: number;
  direction?: 'bidirectional' | 'unidirectional';
}

// Diagram Metadata
export interface DiagramMetadata {
  generatedAt: Date;
  analysisOptions: import('./repository').AnalysisOptions;
  stats: DiagramStats;
  warnings?: string[];
  recommendations?: string[];
}

export interface DiagramStats {
  totalNodes: number;
  totalRelationships: number;
  complexity: number;
  depth: number;
  circularDependencies: number;
}

// Rendering Configuration
export interface RenderOptions {
  theme: DiagramTheme;
  layout: LayoutOptions;
  styling: StylingOptions;
  interactions: InteractionOptions;
}

export interface DiagramTheme {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  accent: string;
  isDark: boolean;
}

export interface LayoutOptions {
  direction: 'TB' | 'BT' | 'LR' | 'RL';
  spacing: number;
  nodeSize: 'small' | 'medium' | 'large';
  showLabels: boolean;
  groupSimilar: boolean;
}

export interface StylingOptions {
  nodeShape: 'rect' | 'circle' | 'rounded';
  edgeStyle: 'solid' | 'dashed' | 'dotted';
  colors: Record<NodeType, string>;
  fontSize: number;
  lineWidth: number;
}

export interface InteractionOptions {
  zoom: boolean;
  pan: boolean;
  clickable: boolean;
  tooltip: boolean;
  highlight: boolean;
}