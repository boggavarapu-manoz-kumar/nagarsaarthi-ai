export type IssueCategory =
  | 'Road Potholes'
  | 'Damaged Roads'
  | 'Overflowing Garbage'
  | 'Blocked Drainage'
  | 'Broken Streetlights'
  | 'Water Leakage'
  | 'Damaged Public Infrastructure';

export type SeverityLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export type ComplaintStatus =
  | 'Submitted'
  | 'Under Review'
  | 'In Progress'
  | 'Resolved'
  | 'Verified';

export type SupportedLanguage = 'en' | 'te' | 'hi' | 'kn';

export type AgentId =
  | 'perception'
  | 'voice'
  | 'classification'
  | 'verification'
  | 'priority'
  | 'geo'
  | 'routing'
  | 'resolution';

export interface AgentStepResult {
  agentId: AgentId;
  agentName: string;
  role: string;
  inputSummary: string;
  outputSummary: string;
  confidence: number; // 0 to 100
  durationMs: number;
  status: 'pending' | 'running' | 'completed';
  executionMode: 'simulated' | 'live';
  timestamp: string;
}

export interface AIAnalysisSummary {
  detectedCategory: IssueCategory;
  severity: SeverityLevel;
  priorityScore: number; // 0 to 100
  confidence: number; // 0 to 100
  summary: string;
  hazardIndicators: string[];
  recommendedDepartment: string;
  estimatedSlaHours: number;
  executionMode: 'simulated' | 'live';
  agentTrace: AgentStepResult[];
}

export interface DuplicateMatch {
  complaintId: string;
  title: string;
  category: IssueCategory;
  distanceMeters: number;
  similarityScore: number; // 0 to 100
  status: ComplaintStatus;
  supporters: number;
  locationAddress: string;
  imageUrl: string;
  submittedAt: string;
}

export interface DuplicateDetectionResult {
  checkedAt: string;
  hasPotentialDuplicates: boolean;
  matches: DuplicateMatch[];
  decision: 'unchecked' | 'unique' | 'supported_existing' | 'submitted_as_new';
  linkedComplaintId?: string;
}

export interface LocationDetails {
  address: string;
  landmark: string;
  ward: string;
  zone: string;
  city: string;
  latitude: number;
  longitude: number;
  geoRiskNote: string;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  actor: string;
  type: 'submission' | 'ai' | 'status' | 'citizen' | 'verification';
}

export interface Complaint {
  id: string;
  title: string;
  imageUrl: string;
  category: IssueCategory;
  description: string;
  severity: SeverityLevel;
  location: LocationDetails;
  submittedAt: string;
  status: ComplaintStatus;
  aiAnalysis: AIAnalysisSummary;
  duplicateDetection: DuplicateDetectionResult;
  activityHistory: ActivityEvent[];
  supporters: number;
  upvotedByMe: boolean;
  reportedByMe: boolean;
  reporterName: string;
  resolutionEvidence?: {
    imageUrl: string;
    note: string;
    submittedAt: string;
    actor: string;
  };
  citizenVerification?: {
    verified: boolean;
    note: string;
    verifiedAt: string;
  };
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'status' | 'ai' | 'verification' | 'system';
  complaintId?: string;
}

export interface CitizenProfile {
  name: string;
  email: string;
  phone: string;
  ward: string;
  city: string;
  language: SupportedLanguage;
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  notificationsEnabled: {
    statusUpdates: boolean;
    aiInsights: boolean;
    nearbyAlerts: boolean;
  };
}

export interface DraftReport {
  imageUrl: string;
  additionalImages?: string[];
  imageSource: 'camera' | 'gallery' | 'sample' | '';
  selectedCategoryHint?: IssueCategory;
  customTitle?: string;
  description: string;
  voiceTranscriptUsed: boolean;
  voiceTranscriptPreview?: string;
  aiAnalysis?: AIAnalysisSummary;
  editedCategory?: IssueCategory;
  editedSeverity?: SeverityLevel;
  location?: LocationDetails;
  duplicateDetection?: DuplicateDetectionResult;
}

export interface AgentCatalogItem {
  id: AgentId;
  order: number;
  name: string;
  shortRole: string;
  description: string;
  inputSpec: string;
  outputSpec: string;
  stage: 'Intake & Analysis' | 'Spatial & Verification' | 'Routing & Lifecycle';
}

export const ISSUE_CATEGORIES: IssueCategory[] = [
  'Road Potholes',
  'Damaged Roads',
  'Overflowing Garbage',
  'Blocked Drainage',
  'Broken Streetlights',
  'Water Leakage',
  'Damaged Public Infrastructure',
];
