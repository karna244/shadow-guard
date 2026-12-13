export type UserRole = 'employee' | 'admin';
export type ToolStatus = 'approved' | 'restricted' | 'blocked';
export type IncidentStatus = 'open' | 'investigating' | 'resolved';
export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';
export type ThemeMode = 'light' | 'dark';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  createdAt: string;
}

export interface ToolPolicy {
  id: string;
  name: string;
  vendor: string;
  category: string;
  status: ToolStatus;
  riskLevel: 'low' | 'medium' | 'high';
  guidance: string;
  updatedAt: string;
}

export interface Incident {
  id: string;
  reporterId: string;
  reporterName: string;
  department: string;
  toolName: string;
  dataCategory: string;
  severity: SeverityLevel;
  status: IncidentStatus;
  summary: string;
  createdAt: string;
}

export interface FindingMatch {
  id: string;
  type:
    | 'api_key'
    | 'password'
    | 'database_url'
    | 'card_number'
    | 'aadhaar'
    | 'pan'
    | 'email'
    | 'phone'
    | 'confidential';
  label: string;
  severity: SeverityLevel;
  weight: number;
  start: number;
  end: number;
  preview: string;
  replacement: string;
  cause: string;
  companyProblem: string;
  remediation: string;
}

export interface ScanResult {
  score: number;
  riskLevel: 'safe' | SeverityLevel;
  findings: FindingMatch[];
  redactedText: string;
  savedTelemetry: boolean;
}

export interface AnalyticsSummary {
  databaseEngine: 'mongodb' | 'local-store';
  kpis: {
    totalIncidents: number;
    openIncidents: number;
    highCriticalIncidents: number;
    totalScans: number;
    avgScanScore: number;
  };
  dailyTrend: Array<{ date: string; label: string; count: number }>;
  bySeverity: Array<{ severity: SeverityLevel; count: number }>;
  byTool: Array<{ toolName: string; count: number }>;
  byDepartment: Array<{ department: string; count: number }>;
}

export interface ScanHistoryItem {
  id: string;
  userId?: string;
  userName?: string;
  department: string;
  score: number;
  severity: 'safe' | SeverityLevel;
  findingTypes: string[];
  redactedPreview?: string;
  createdAt: string;
}

export type AdminActionType =
  | 'incident_status'
  | 'incident_deleted'
  | 'tool_created'
  | 'tool_updated'
  | 'prompt_shared';

export interface AdminActionItem {
  id: string;
  adminId: string;
  adminName: string;
  actionType: AdminActionType;
  targetLabel: string;
  detail: string;
  createdAt: string;
}

export type ShareRecipientScope = 'all' | 'department' | 'user';

export interface DirectoryUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
}

export interface SafePromptShare {
  id: string;
  senderId: string;
  senderName: string;
  recipientScope: ShareRecipientScope;
  recipientId?: string;
  recipientName?: string;
  recipientDepartment?: string;
  title: string;
  safePrompt: string;
  note?: string;
  createdAt: string;
}

export interface ProfileHistoryResponse {
  profile: User;
  stats: {
    totalScans: number;
    avgRiskScore: number;
    highRiskScans: number;
    incidentsSubmitted: number;
    pendingWorksCount: number;
    completedActionsCount: number;
    sharedPromptsCount: number;
  };
  scanHistory: ScanHistoryItem[];
  myIncidents: Incident[];
  pendingWorks: Incident[];
  adminWorkHistory: AdminActionItem[];
  sharedPrompts: SafePromptShare[];
}
