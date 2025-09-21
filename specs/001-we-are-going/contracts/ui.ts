/**
 * UI State and Component Contracts
 * TypeScript interfaces for user interface management
 */

// Application State Management
export interface UIState {
  currentStep: AppStep;
  isLoading: boolean;
  loadingMessage?: string;
  error?: AppError;
  theme: ThemeConfig;
  preferences: UserPreferences;
}

export enum AppStep {
  Input = 'input',
  Validating = 'validating',
  Analyzing = 'analyzing',
  Displaying = 'displaying',
  Error = 'error'
}

// Error Handling
export interface AppError {
  type: ErrorType;
  message: string;
  details?: string;
  timestamp: Date;
  recoverable: boolean;
  actions?: ErrorAction[];
}

export enum ErrorType {
  Validation = 'validation',
  Network = 'network',
  Analysis = 'analysis',
  Rendering = 'rendering',
  RateLimit = 'rateLimit',
  Unknown = 'unknown'
}

export interface ErrorAction {
  label: string;
  action: () => void;
  primary?: boolean;
}

// Theme Configuration
export interface ThemeConfig {
  mode: 'light' | 'dark';
  colors: ThemeColors;
  typography: TypographyConfig;
  spacing: SpacingConfig;
  animations: AnimationConfig;
}

export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  error: string;
  accent: string;
}

export interface TypographyConfig {
  fontFamily: string;
  fontSizes: Record<string, string>;
  fontWeights: Record<string, number>;
  lineHeights: Record<string, number>;
}

export interface SpacingConfig {
  unit: number; // Base spacing unit in pixels
  scale: number[]; // Multipliers for different spacing levels
}

export interface AnimationConfig {
  duration: {
    fast: number;
    normal: number;
    slow: number;
  };
  easing: {
    ease: string;
    easeIn: string;
    easeOut: string;
    easeInOut: string;
  };
}

// User Preferences
export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  defaultAnalysisOptions: Partial<import('./repository').AnalysisOptions>;
  diagramPreferences: DiagramPreferences;
  accessibility: AccessibilityPreferences;
  performance: PerformancePreferences;
}

export interface DiagramPreferences {
  defaultLayout: import('./diagram').LayoutOptions;
  autoZoom: boolean;
  showMinimap: boolean;
  animateTransitions: boolean;
  exportFormat: 'svg' | 'png' | 'pdf';
}

export interface AccessibilityPreferences {
  reduceMotion: boolean;
  highContrast: boolean;
  fontSize: 'small' | 'medium' | 'large';
  screenReader: boolean;
  keyboardNavigation: boolean;
}

export interface PerformancePreferences {
  maxNodes: number;
  enableVirtualization: boolean;
  loadTimeout: number;
  cacheResults: boolean;
  prefetchCommon: boolean;
}

// Component Props Interfaces
export interface RepositoryInputProps {
  onSubmit: (url: string) => void;
  isLoading?: boolean;
  error?: string;
  placeholder?: string;
  autoFocus?: boolean;
}

export interface DiagramViewerProps {
  diagram: import('./diagram').DiagramData;
  onNodeClick?: (nodeId: string) => void;
  onRelationshipClick?: (relationship: import('./diagram').DiagramRelationship) => void;
  className?: string;
  height?: string | number;
  width?: string | number;
}

export interface LoadingIndicatorProps {
  message?: string;
  progress?: number;
  details?: string;
  cancellable?: boolean;
  onCancel?: () => void;
}

export interface ErrorDisplayProps {
  error: AppError;
  onRetry?: () => void;
  onDismiss?: () => void;
  compact?: boolean;
}

// Event Handlers
export interface AppEventHandlers {
  onRepositorySubmit: (url: string) => Promise<void>;
  onAnalysisRetry: () => Promise<void>;
  onThemeChange: (theme: 'light' | 'dark') => void;
  onPreferencesUpdate: (preferences: Partial<UserPreferences>) => void;
  onDiagramExport: (format: 'svg' | 'png' | 'pdf') => Promise<void>;
  onErrorDismiss: () => void;
}