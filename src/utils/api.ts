import type {
  AnalyticsSummary,
  DirectoryUser,
  Incident,
  IncidentStatus,
  ProfileHistoryResponse,
  SafePromptShare,
  ScanResult,
  SeverityLevel,
  ShareRecipientScope,
  ToolPolicy,
  ToolStatus,
  User,
} from '../types';

let inMemoryToken: string | null = null;

export function setInMemoryToken(token: string | null): void {
  inMemoryToken = token;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'ShadowGuard',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getBootstrapStatus: () => request<{ adminExists: boolean }>('/api/auth/bootstrap-status'),
  getMe: () => request<{ user: User | null }>('/api/auth/me'),
  setupAdmin: (payload: { name: string; email: string; password: string; department: string }) =>
    request<{ token: string; user: User }>('/api/auth/setup-admin', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  register: (payload: { name: string; email: string; password: string; department: string }) =>
    request<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string }) =>
    request<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  scanPrompt: (prompt: string) =>
    request<ScanResult>('/api/scan', {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    }),

  getTools: () => request<{ tools: ToolPolicy[] }>('/api/tools'),
  createTool: (payload: {
    name: string;
    vendor: string;
    category: string;
    status: ToolStatus;
    guidance: string;
  }) =>
    request<{ tool: ToolPolicy }>('/api/tools', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateTool: (id: string, payload: { status?: ToolStatus; guidance?: string }) =>
    request<{ tool: ToolPolicy }>(`/api/tools/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  getIncidents: () => request<{ incidents: Incident[] }>('/api/incidents'),
  createIncident: (payload: {
    toolName: string;
    department: string;
    dataCategory: string;
    severity: SeverityLevel;
    summary: string;
  }) =>
    request<{ incident: Incident }>('/api/incidents', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateIncidentStatus: (id: string, status: IncidentStatus) =>
    request<{ incident: Incident }>(`/api/incidents/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteIncident: (id: string) =>
    request<{ ok: boolean }>(`/api/incidents/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getAnalytics: () => request<AnalyticsSummary>('/api/analytics'),
  getProfileHistory: () => request<ProfileHistoryResponse>('/api/profile/history'),
  getUsersDirectory: () => request<{ users: DirectoryUser[] }>('/api/users/directory'),
  sendSafePrompt: (payload: {
    title: string;
    safePrompt: string;
    note?: string;
    recipientScope: ShareRecipientScope;
    recipientId?: string;
    recipientDepartment?: string;
  }) =>
    request<{ share: SafePromptShare }>('/api/safe-prompts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
