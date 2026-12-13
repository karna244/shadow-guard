import fs from 'fs';
import path from 'path';
import mongoose, { Schema, type Document } from 'mongoose';

export type UserRole = 'employee' | 'admin';
export type ToolStatus = 'approved' | 'restricted' | 'blocked';
export type IncidentStatus = 'open' | 'investigating' | 'resolved';
export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  department: string;
  createdAt: string;
}

export interface ToolPolicyRecord {
  id: string;
  name: string;
  vendor: string;
  category: string;
  status: ToolStatus;
  riskLevel: 'low' | 'medium' | 'high';
  guidance: string;
  updatedAt: string;
}

export interface IncidentRecord {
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

export interface ScanMetricRecord {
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

export interface AdminActionRecord {
  id: string;
  adminId: string;
  adminName: string;
  actionType: AdminActionType;
  targetLabel: string;
  detail: string;
  createdAt: string;
}

export type ShareRecipientScope = 'all' | 'department' | 'user';

export interface SafePromptShareRecord {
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

// Mongoose Schemas
interface UserDoc extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  department: string;
  createdAt: Date;
}

interface ToolPolicyDoc extends Document {
  name: string;
  vendor: string;
  category: string;
  status: ToolStatus;
  riskLevel: 'low' | 'medium' | 'high';
  guidance: string;
  updatedAt: Date;
}

interface IncidentDoc extends Document {
  reporterId: string;
  reporterName: string;
  department: string;
  toolName: string;
  dataCategory: string;
  severity: SeverityLevel;
  status: IncidentStatus;
  summary: string;
  createdAt: Date;
}

interface ScanMetricDoc extends Document {
  userId?: string;
  userName?: string;
  department: string;
  score: number;
  severity: 'safe' | SeverityLevel;
  findingTypes: string[];
  redactedPreview?: string;
  createdAt: Date;
}

interface AdminActionDoc extends Document {
  adminId: string;
  adminName: string;
  actionType: AdminActionType;
  targetLabel: string;
  detail: string;
  createdAt: Date;
}

interface SafePromptShareDoc extends Document {
  senderId: string;
  senderName: string;
  recipientScope: ShareRecipientScope;
  recipientId?: string;
  recipientName?: string;
  recipientDepartment?: string;
  title: string;
  safePrompt: string;
  note?: string;
  createdAt: Date;
}

const UserSchema = new Schema<UserDoc>({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['employee', 'admin'], default: 'employee' },
  department: { type: String, default: 'Engineering' },
  createdAt: { type: Date, default: Date.now },
});

const ToolPolicySchema = new Schema<ToolPolicyDoc>({
  name: { type: String, required: true, unique: true, trim: true },
  vendor: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  status: { type: String, enum: ['approved', 'restricted', 'blocked'], required: true },
  riskLevel: { type: String, enum: ['low', 'medium', 'high'], required: true },
  guidance: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now },
});

const IncidentSchema = new Schema<IncidentDoc>({
  reporterId: { type: String, required: true, index: true },
  reporterName: { type: String, required: true },
  department: { type: String, required: true, index: true },
  toolName: { type: String, required: true, index: true },
  dataCategory: { type: String, required: true },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], required: true, index: true },
  status: { type: String, enum: ['open', 'investigating', 'resolved'], default: 'open', index: true },
  summary: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, index: true },
});

const ScanMetricSchema = new Schema<ScanMetricDoc>({
  userId: { type: String, index: true },
  userName: { type: String },
  department: { type: String, default: 'General' },
  score: { type: Number, required: true },
  severity: { type: String, enum: ['safe', 'low', 'medium', 'high', 'critical'], required: true },
  findingTypes: [{ type: String }],
  redactedPreview: { type: String },
  createdAt: { type: Date, default: Date.now, index: true },
});

const AdminActionSchema = new Schema<AdminActionDoc>({
  adminId: { type: String, required: true, index: true },
  adminName: { type: String, required: true },
  actionType: {
    type: String,
    enum: ['incident_status', 'incident_deleted', 'tool_created', 'tool_updated', 'prompt_shared'],
    required: true,
  },
  targetLabel: { type: String, required: true },
  detail: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, index: true },
});

const SafePromptShareSchema = new Schema<SafePromptShareDoc>({
  senderId: { type: String, required: true, index: true },
  senderName: { type: String, required: true },
  recipientScope: { type: String, enum: ['all', 'department', 'user'], required: true },
  recipientId: { type: String, index: true },
  recipientName: { type: String },
  recipientDepartment: { type: String, index: true },
  title: { type: String, required: true },
  safePrompt: { type: String, required: true },
  note: { type: String },
  createdAt: { type: Date, default: Date.now, index: true },
});

const UserModel = mongoose.models.User || mongoose.model<UserDoc>('User', UserSchema);
const ToolPolicyModel = mongoose.models.ToolPolicy || mongoose.model<ToolPolicyDoc>('ToolPolicy', ToolPolicySchema);
const IncidentModel = mongoose.models.Incident || mongoose.model<IncidentDoc>('Incident', IncidentSchema);
const ScanMetricModel = mongoose.models.ScanMetric || mongoose.model<ScanMetricDoc>('ScanMetric', ScanMetricSchema);
const AdminActionModel = mongoose.models.AdminAction || mongoose.model<AdminActionDoc>('AdminAction', AdminActionSchema);
const SafePromptShareModel =
  mongoose.models.SafePromptShare || mongoose.model<SafePromptShareDoc>('SafePromptShare', SafePromptShareSchema);

interface LocalStoreData {
  users: UserRecord[];
  tools: ToolPolicyRecord[];
  incidents: IncidentRecord[];
  scans: ScanMetricRecord[];
  adminActions: AdminActionRecord[];
  safeShares: SafePromptShareRecord[];
}

const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'shadowguard-data')
  : path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'shadowguard.json');

let mongoConnected = false;
let localStore: LocalStoreData = {
  users: [],
  tools: [],
  incidents: [],
  scans: [],
  adminActions: [],
  safeShares: [],
};

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function buildSeedTools(): Array<Omit<ToolPolicyRecord, 'id'>> {
  const now = new Date().toISOString();
  return [
    {
      name: 'Claude Enterprise',
      vendor: 'Anthropic',
      category: 'General LLM',
      status: 'approved',
      riskLevel: 'low',
      guidance: 'Zero-data-retention enterprise workspace enabled. Approved for internal synthesis and code review after removing credentials.',
      updatedAt: now,
    },
    {
      name: 'GitHub Copilot Business',
      vendor: 'GitHub',
      category: 'Code Assistant',
      status: 'approved',
      riskLevel: 'low',
      guidance: 'Approved inside managed IDE profiles. Public code suggestions filter enabled; never paste production .env files.',
      updatedAt: now,
    },
    {
      name: 'Gemini for Workspace',
      vendor: 'Google Cloud',
      category: 'Productivity Suite',
      status: 'approved',
      riskLevel: 'low',
      guidance: 'Covered under enterprise Workspace DLP boundary. Approved for drafting documents and summarizing internal meetings.',
      updatedAt: now,
    },
    {
      name: 'ChatGPT Free / Plus',
      vendor: 'OpenAI',
      category: 'Public LLM',
      status: 'restricted',
      riskLevel: 'medium',
      guidance: 'Personal consumer accounts lack audit logging. Redact all customer PII, API keys, and source code before prompting.',
      updatedAt: now,
    },
    {
      name: 'Microsoft Copilot (Personal)',
      vendor: 'Microsoft',
      category: 'Public LLM',
      status: 'restricted',
      riskLevel: 'medium',
      guidance: 'Use corporate Entra ID session only. Personal browser sessions are restricted from internal roadmap or financial context.',
      updatedAt: now,
    },
    {
      name: 'Perplexity Public',
      vendor: 'Perplexity AI',
      category: 'Research Search',
      status: 'restricted',
      riskLevel: 'medium',
      guidance: 'Permitted for public market research queries only. Uploading internal PDFs or spreadsheets is prohibited.',
      updatedAt: now,
    },
    {
      name: 'DeepSeek Web Chat',
      vendor: 'DeepSeek',
      category: 'Public LLM',
      status: 'blocked',
      riskLevel: 'high',
      guidance: 'Blocked on corporate network due to cross-border data residency and model training retention terms.',
      updatedAt: now,
    },
    {
      name: 'Unverified PDF Summarizers',
      vendor: 'Various',
      category: 'Document Utility',
      status: 'blocked',
      riskLevel: 'high',
      guidance: 'Blocked. Consumer PDF AI sites frequently cache uploaded contracts, Aadhaar/PAN records, and financial statements.',
      updatedAt: now,
    },
    {
      name: 'Midjourney Discord Bot',
      vendor: 'Midjourney',
      category: 'Image Generation',
      status: 'restricted',
      riskLevel: 'medium',
      guidance: 'Approved only for Marketing concept exploration. Do not upload unreleased product schematics or client photos.',
      updatedAt: now,
    },
  ];
}

function buildSeedIncidents(): Array<Omit<IncidentRecord, 'id'>> {
  const daysAgo = (d: number) => new Date(Date.now() - d * 24 * 60 * 60 * 1000).toISOString();
  return [
    {
      reporterId: 'seed_emp_1',
      reporterName: 'Aarav Mehta',
      department: 'Engineering',
      toolName: 'ChatGPT Free / Plus',
      dataCategory: 'Database URL & API Key',
      severity: 'critical',
      status: 'investigating',
      summary: 'Pasted staging MongoDB connection string and Stripe test secret into personal browser session while debugging timeout.',
      createdAt: daysAgo(1),
    },
    {
      reporterId: 'seed_emp_2',
      reporterName: 'Elena Rostova',
      department: 'Finance',
      toolName: 'Unverified PDF Summarizers',
      dataCategory: 'PAN & Financial Ledger',
      severity: 'high',
      status: 'open',
      summary: 'Uploaded quarterly vendor reconciliation sheet containing PAN numbers and bank routing details to third-party PDF AI tool.',
      createdAt: daysAgo(2),
    },
    {
      reporterId: 'seed_emp_3',
      reporterName: 'Marcus Vance',
      department: 'Human Resources',
      toolName: 'ChatGPT Free / Plus',
      dataCategory: 'Aadhaar & Employee PII',
      severity: 'high',
      status: 'open',
      summary: 'Shared onboarding verification table containing candidate emails, phone numbers, and masked Aadhaar digits for formatting.',
      createdAt: daysAgo(4),
    },
    {
      reporterId: 'seed_emp_4',
      reporterName: 'Priya Nair',
      department: 'Legal',
      toolName: 'Perplexity Public',
      dataCategory: 'Confidential M&A Clause',
      severity: 'medium',
      status: 'resolved',
      summary: 'Checked wording of draft NDA marked Strictly Confidential; access revoked and document rotated.',
      createdAt: daysAgo(6),
    },
    {
      reporterId: 'seed_emp_5',
      reporterName: 'Daniel Kim',
      department: 'Engineering',
      toolName: 'DeepSeek Web Chat',
      dataCategory: 'Source Code & AWS Key',
      severity: 'critical',
      status: 'resolved',
      summary: 'Tested Terraform snippet containing IAM access key ID before network rule triggered; key rotated within 15 minutes.',
      createdAt: daysAgo(9),
    },
    {
      reporterId: 'seed_emp_6',
      reporterName: 'Sofia Alvarez',
      department: 'Sales',
      toolName: 'ChatGPT Free / Plus',
      dataCategory: 'Customer Contact List',
      severity: 'medium',
      status: 'resolved',
      summary: 'Pasted 40 enterprise prospect email addresses and phone numbers to draft outreach cadence.',
      createdAt: daysAgo(12),
    },
    {
      reporterId: 'seed_emp_7',
      reporterName: 'Liam OConnor',
      department: 'Operations',
      toolName: 'Microsoft Copilot (Personal)',
      dataCategory: 'Internal Pricing Sheet',
      severity: 'low',
      status: 'resolved',
      summary: 'Used personal browser profile to summarize internal vendor discount structure.',
      createdAt: daysAgo(16),
    },
    {
      reporterId: 'seed_emp_8',
      reporterName: 'Nadia Patel',
      department: 'Engineering',
      toolName: 'ChatGPT Free / Plus',
      dataCategory: 'JWT Secret & Config',
      severity: 'high',
      status: 'investigating',
      summary: 'Shared Express middleware snippet with hardcoded bearer token during incident postmortem.',
      createdAt: daysAgo(20),
    },
    {
      reporterId: 'seed_emp_9',
      reporterName: 'Hannah Brooks',
      department: 'Marketing',
      toolName: 'Midjourney Discord Bot',
      dataCategory: 'Unreleased Product Brief',
      severity: 'low',
      status: 'resolved',
      summary: 'Included internal codename and launch date in public Discord prompt channel.',
      createdAt: daysAgo(24),
    },
    {
      reporterId: 'seed_emp_10',
      reporterName: 'Vikram Singh',
      department: 'Finance',
      toolName: 'Unverified PDF Summarizers',
      dataCategory: 'Corporate Card Billing',
      severity: 'critical',
      status: 'resolved',
      summary: 'Uploaded expense audit CSV containing full corporate card numbers; card batch reissued.',
      createdAt: daysAgo(27),
    },
  ];
}

function buildSeedScans(): Array<Omit<ScanMetricRecord, 'id'>> {
  const daysAgo = (d: number) => new Date(Date.now() - d * 24 * 60 * 60 * 1000).toISOString();
  return [
    { department: 'Engineering', score: 82, severity: 'critical', findingTypes: ['database_url', 'api_key'], createdAt: daysAgo(1) },
    { department: 'Finance', score: 64, severity: 'high', findingTypes: ['card_number', 'pan'], createdAt: daysAgo(2) },
    { department: 'Human Resources', score: 48, severity: 'high', findingTypes: ['aadhaar', 'email'], createdAt: daysAgo(3) },
    { department: 'Legal', score: 25, severity: 'medium', findingTypes: ['confidential'], createdAt: daysAgo(5) },
    { department: 'Sales', score: 14, severity: 'low', findingTypes: ['email', 'phone'], createdAt: daysAgo(7) },
    { department: 'Engineering', score: 0, severity: 'safe', findingTypes: [], createdAt: daysAgo(8) },
    { department: 'Operations', score: 36, severity: 'medium', findingTypes: ['password'], createdAt: daysAgo(11) },
  ];
}

function saveLocalStore(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(localStore, null, 2), 'utf8');
  } catch (err) {
    console.warn('Could not persist local store to disk:', err);
  }
}

function loadLocalStore(): void {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
      localStore = {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        tools: Array.isArray(parsed.tools) ? parsed.tools : [],
        incidents: Array.isArray(parsed.incidents) ? parsed.incidents : [],
        scans: Array.isArray(parsed.scans) ? parsed.scans : [],
        adminActions: Array.isArray(parsed.adminActions) ? parsed.adminActions : [],
        safeShares: Array.isArray(parsed.safeShares) ? parsed.safeShares : [],
      };
    }
  } catch {
    localStore = { users: [], tools: [], incidents: [], scans: [], adminActions: [], safeShares: [] };
  }

  if (localStore.tools.length === 0) {
    localStore.tools = buildSeedTools().map((t) => ({ ...t, id: makeId('tool') }));
  }
  if (localStore.incidents.length === 0) {
    localStore.incidents = buildSeedIncidents().map((i) => ({ ...i, id: makeId('inc') }));
  }
  if (localStore.scans.length === 0) {
    localStore.scans = buildSeedScans().map((s) => ({ ...s, id: makeId('scan') }));
  }
  saveLocalStore();
}

let initPromise: Promise<'mongodb' | 'local-store'> | null = null;

export function initDatabase(): Promise<'mongodb' | 'local-store'> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const uri = process.env.MONGODB_URI?.trim();
    if (uri) {
      try {
        if (mongoose.connection.readyState !== 1) {
          await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
        }
        mongoConnected = true;

        const toolCount = await ToolPolicyModel.countDocuments();
        if (toolCount === 0) {
          await ToolPolicyModel.insertMany(buildSeedTools());
        }
        const incCount = await IncidentModel.countDocuments();
        if (incCount === 0) {
          await IncidentModel.insertMany(buildSeedIncidents());
        }
        const scanCount = await ScanMetricModel.countDocuments();
        if (scanCount === 0) {
          await ScanMetricModel.insertMany(buildSeedScans());
        }
        console.log('Connected to MongoDB via Mongoose.');
        return 'mongodb' as const;
      } catch (err) {
        console.warn('MongoDB connection failed, falling back to local persistent store:', (err as Error).message);
        mongoConnected = false;
      }
    }

    loadLocalStore();
    console.log('Initialized ShadowGuard local persistent data store.');
    return 'local-store' as const;
  })();

  return initPromise;
}

export function getDatabaseEngine(): 'mongodb' | 'local-store' {
  return mongoConnected ? 'mongodb' : 'local-store';
}

// Users repository
export async function hasAnyAdmin(): Promise<boolean> {
  if (mongoConnected) {
    const count = await UserModel.countDocuments({ role: 'admin' });
    return count > 0;
  }
  return localStore.users.some((u) => u.role === 'admin');
}

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const cleanEmail = String(email).trim().toLowerCase();
  if (mongoConnected) {
    const doc = await UserModel.findOne({ email: cleanEmail }).lean<UserDoc & { _id: unknown }>();
    if (!doc) return null;
    return {
      id: String(doc._id),
      name: doc.name,
      email: doc.email,
      passwordHash: doc.passwordHash,
      role: doc.role,
      department: doc.department,
      createdAt: new Date(doc.createdAt).toISOString(),
    };
  }
  return localStore.users.find((u) => u.email === cleanEmail) ?? null;
}

export async function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  department: string;
}): Promise<UserRecord> {
  const cleanEmail = String(input.email).trim().toLowerCase();
  if (mongoConnected) {
    const created = await UserModel.create({
      name: input.name.trim(),
      email: cleanEmail,
      passwordHash: input.passwordHash,
      role: input.role,
      department: input.department.trim() || 'Engineering',
    });
    return {
      id: String(created._id),
      name: created.name,
      email: created.email,
      passwordHash: created.passwordHash,
      role: created.role,
      department: created.department,
      createdAt: created.createdAt.toISOString(),
    };
  }

  const record: UserRecord = {
    id: makeId('usr'),
    name: input.name.trim(),
    email: cleanEmail,
    passwordHash: input.passwordHash,
    role: input.role,
    department: input.department.trim() || 'Engineering',
    createdAt: new Date().toISOString(),
  };
  localStore.users.push(record);
  saveLocalStore();
  return record;
}

// Tool Policies repository
export async function listToolPolicies(): Promise<ToolPolicyRecord[]> {
  if (mongoConnected) {
    const docs = await ToolPolicyModel.find({}).sort({ name: 1 }).lean<Array<ToolPolicyDoc & { _id: unknown }>>();
    return docs.map((d) => ({
      id: String(d._id),
      name: d.name,
      vendor: d.vendor,
      category: d.category,
      status: d.status,
      riskLevel: d.riskLevel,
      guidance: d.guidance,
      updatedAt: new Date(d.updatedAt).toISOString(),
    }));
  }
  return [...localStore.tools].sort((a, b) => a.name.localeCompare(b.name));
}

export async function createToolPolicy(input: Omit<ToolPolicyRecord, 'id' | 'updatedAt'>): Promise<ToolPolicyRecord> {
  if (mongoConnected) {
    const doc = await ToolPolicyModel.create({
      ...input,
      updatedAt: new Date(),
    });
    return {
      id: String(doc._id),
      name: doc.name,
      vendor: doc.vendor,
      category: doc.category,
      status: doc.status,
      riskLevel: doc.riskLevel,
      guidance: doc.guidance,
      updatedAt: doc.updatedAt.toISOString(),
    };
  }

  const exists = localStore.tools.some((t) => t.name.toLowerCase() === input.name.trim().toLowerCase());
  if (exists) {
    throw new Error('A tool with this name already exists');
  }
  const record: ToolPolicyRecord = {
    id: makeId('tool'),
    name: input.name.trim(),
    vendor: input.vendor.trim(),
    category: input.category.trim(),
    status: input.status,
    riskLevel: input.riskLevel,
    guidance: input.guidance.trim(),
    updatedAt: new Date().toISOString(),
  };
  localStore.tools.push(record);
  saveLocalStore();
  return record;
}

export async function updateToolPolicy(
  id: string,
  updates: Partial<Pick<ToolPolicyRecord, 'status' | 'riskLevel' | 'guidance'>>,
): Promise<ToolPolicyRecord | null> {
  if (mongoConnected) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const doc = await ToolPolicyModel.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: new Date() },
      { new: true },
    ).lean<(ToolPolicyDoc & { _id: unknown }) | null>();
    if (!doc) return null;
    return {
      id: String(doc._id),
      name: doc.name,
      vendor: doc.vendor,
      category: doc.category,
      status: doc.status,
      riskLevel: doc.riskLevel,
      guidance: doc.guidance,
      updatedAt: new Date(doc.updatedAt).toISOString(),
    };
  }

  const idx = localStore.tools.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  localStore.tools[idx] = {
    ...localStore.tools[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveLocalStore();
  return localStore.tools[idx];
}

// Incidents repository
export async function listIncidents(filter: { reporterId?: string }): Promise<IncidentRecord[]> {
  if (mongoConnected) {
    const query = filter.reporterId ? { reporterId: String(filter.reporterId) } : {};
    const docs = await IncidentModel.find(query).sort({ createdAt: -1 }).lean<Array<IncidentDoc & { _id: unknown }>>();
    return docs.map((d) => ({
      id: String(d._id),
      reporterId: d.reporterId,
      reporterName: d.reporterName,
      department: d.department,
      toolName: d.toolName,
      dataCategory: d.dataCategory,
      severity: d.severity,
      status: d.status,
      summary: d.summary,
      createdAt: new Date(d.createdAt).toISOString(),
    }));
  }

  const list = filter.reporterId
    ? localStore.incidents.filter((i) => i.reporterId === filter.reporterId)
    : localStore.incidents;
  return [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function createIncident(input: Omit<IncidentRecord, 'id' | 'status' | 'createdAt'>): Promise<IncidentRecord> {
  if (mongoConnected) {
    const doc = await IncidentModel.create({
      ...input,
      status: 'open',
      createdAt: new Date(),
    });
    return {
      id: String(doc._id),
      reporterId: doc.reporterId,
      reporterName: doc.reporterName,
      department: doc.department,
      toolName: doc.toolName,
      dataCategory: doc.dataCategory,
      severity: doc.severity,
      status: doc.status,
      summary: doc.summary,
      createdAt: doc.createdAt.toISOString(),
    };
  }

  const record: IncidentRecord = {
    id: makeId('inc'),
    ...input,
    status: 'open',
    createdAt: new Date().toISOString(),
  };
  localStore.incidents.unshift(record);
  saveLocalStore();
  return record;
}

export async function updateIncidentStatus(id: string, status: IncidentStatus): Promise<IncidentRecord | null> {
  if (mongoConnected) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    const doc = await IncidentModel.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    ).lean<(IncidentDoc & { _id: unknown }) | null>();
    if (!doc) return null;
    return {
      id: String(doc._id),
      reporterId: doc.reporterId,
      reporterName: doc.reporterName,
      department: doc.department,
      toolName: doc.toolName,
      dataCategory: doc.dataCategory,
      severity: doc.severity,
      status: doc.status,
      summary: doc.summary,
      createdAt: new Date(doc.createdAt).toISOString(),
    };
  }

  const idx = localStore.incidents.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  localStore.incidents[idx] = { ...localStore.incidents[idx], status };
  saveLocalStore();
  return localStore.incidents[idx];
}

export async function deleteIncident(id: string): Promise<boolean> {
  if (mongoConnected) {
    if (!mongoose.Types.ObjectId.isValid(id)) return false;
    const res = await IncidentModel.deleteOne({ _id: id });
    return res.deletedCount > 0;
  }

  const before = localStore.incidents.length;
  localStore.incidents = localStore.incidents.filter((i) => i.id !== id);
  if (localStore.incidents.length !== before) {
    saveLocalStore();
    return true;
  }
  return false;
}

// Scan Metrics (score + sanitized redacted preview — NEVER unredacted secrets!)
export async function recordScanMetric(input: Omit<ScanMetricRecord, 'id' | 'createdAt'>): Promise<void> {
  if (mongoConnected) {
    await ScanMetricModel.create({
      userId: input.userId,
      userName: input.userName,
      department: input.department,
      score: input.score,
      severity: input.severity,
      findingTypes: input.findingTypes,
      redactedPreview: input.redactedPreview,
      createdAt: new Date(),
    });
    return;
  }

  localStore.scans.unshift({
    id: makeId('scan'),
    ...input,
    createdAt: new Date().toISOString(),
  });
  saveLocalStore();
}

export async function listUserScans(userId: string): Promise<ScanMetricRecord[]> {
  if (mongoConnected) {
    const docs = await ScanMetricModel.find({ userId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean<Array<ScanMetricDoc & { _id: unknown }>>();
    return docs.map((d) => ({
      id: String(d._id),
      userId: d.userId,
      userName: d.userName,
      department: d.department,
      score: d.score,
      severity: d.severity,
      findingTypes: d.findingTypes ?? [],
      redactedPreview: d.redactedPreview,
      createdAt: new Date(d.createdAt).toISOString(),
    }));
  }

  return localStore.scans
    .filter((s) => s.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 100);
}

export async function recordAdminAction(
  input: Omit<AdminActionRecord, 'id' | 'createdAt'>,
): Promise<AdminActionRecord> {
  if (mongoConnected) {
    const doc = await AdminActionModel.create({
      ...input,
      createdAt: new Date(),
    });
    return {
      id: String(doc._id),
      adminId: doc.adminId,
      adminName: doc.adminName,
      actionType: doc.actionType,
      targetLabel: doc.targetLabel,
      detail: doc.detail,
      createdAt: doc.createdAt.toISOString(),
    };
  }

  const record: AdminActionRecord = {
    id: makeId('act'),
    ...input,
    createdAt: new Date().toISOString(),
  };
  localStore.adminActions.unshift(record);
  saveLocalStore();
  return record;
}

export async function listAdminActions(adminId?: string): Promise<AdminActionRecord[]> {
  if (mongoConnected) {
    const query = adminId ? { adminId } : {};
    const docs = await AdminActionModel.find(query)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean<Array<AdminActionDoc & { _id: unknown }>>();
    return docs.map((d) => ({
      id: String(d._id),
      adminId: d.adminId,
      adminName: d.adminName,
      actionType: d.actionType,
      targetLabel: d.targetLabel,
      detail: d.detail,
      createdAt: new Date(d.createdAt).toISOString(),
    }));
  }

  const items = adminId
    ? localStore.adminActions.filter((a) => a.adminId === adminId)
    : localStore.adminActions;
  return [...items]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 100);
}

export async function listUsersDirectory(): Promise<
  Array<{ id: string; name: string; email: string; role: UserRole; department: string }>
> {
  if (mongoConnected) {
    const docs = await UserModel.find({}, { name: 1, email: 1, role: 1, department: 1 })
      .sort({ name: 1 })
      .lean<Array<Pick<UserDoc, 'name' | 'email' | 'role' | 'department'> & { _id: unknown }>>();
    return docs.map((d) => ({
      id: String(d._id),
      name: d.name,
      email: d.email,
      role: d.role,
      department: d.department,
    }));
  }

  return localStore.users
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      department: u.department,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function createSafePromptShare(
  input: Omit<SafePromptShareRecord, 'id' | 'createdAt'>,
): Promise<SafePromptShareRecord> {
  if (mongoConnected) {
    const doc = await SafePromptShareModel.create({
      ...input,
      createdAt: new Date(),
    });
    return {
      id: String(doc._id),
      senderId: doc.senderId,
      senderName: doc.senderName,
      recipientScope: doc.recipientScope,
      recipientId: doc.recipientId,
      recipientName: doc.recipientName,
      recipientDepartment: doc.recipientDepartment,
      title: doc.title,
      safePrompt: doc.safePrompt,
      note: doc.note,
      createdAt: doc.createdAt.toISOString(),
    };
  }

  const record: SafePromptShareRecord = {
    id: makeId('shr'),
    ...input,
    createdAt: new Date().toISOString(),
  };
  localStore.safeShares.unshift(record);
  saveLocalStore();
  return record;
}

export async function listSafePromptSharesForUser(params: {
  userId: string;
  department: string;
  role: UserRole;
}): Promise<SafePromptShareRecord[]> {
  if (mongoConnected) {
    const filter =
      params.role === 'admin'
        ? {
            $or: [
              { senderId: params.userId },
              { recipientScope: 'all' },
              { recipientScope: 'department', recipientDepartment: params.department },
              { recipientScope: 'user', recipientId: params.userId },
            ],
          }
        : {
            $or: [
              { recipientScope: 'all' },
              { recipientScope: 'department', recipientDepartment: params.department },
              { recipientScope: 'user', recipientId: params.userId },
            ],
          };

    const docs = await SafePromptShareModel.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean<Array<SafePromptShareDoc & { _id: unknown }>>();
    return docs.map((d) => ({
      id: String(d._id),
      senderId: d.senderId,
      senderName: d.senderName,
      recipientScope: d.recipientScope,
      recipientId: d.recipientId,
      recipientName: d.recipientName,
      recipientDepartment: d.recipientDepartment,
      title: d.title,
      safePrompt: d.safePrompt,
      note: d.note,
      createdAt: new Date(d.createdAt).toISOString(),
    }));
  }

  return localStore.safeShares
    .filter((s) => {
      if (params.role === 'admin' && s.senderId === params.userId) return true;
      if (s.recipientScope === 'all') return true;
      if (s.recipientScope === 'department' && s.recipientDepartment === params.department) return true;
      if (s.recipientScope === 'user' && s.recipientId === params.userId) return true;
      return false;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 100);
}

export async function getAnalyticsSummary() {
  const thirtyDaysAgo = new Date(Date.now() - 29 * 24 * 60 * 60 * 1000);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  // Build 30-day calendar buckets
  const buckets: Array<{ date: string; label: string; count: number }> = [];
  const bucketMap = new Map<string, number>();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const iso = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    buckets.push({ date: iso, label, count: 0 });
    bucketMap.set(iso, 0);
  }

  if (mongoConnected) {
    const [totalIncidents, openIncidents, highCriticalIncidents, dailyAgg, sevAgg, toolAgg, deptAgg, scanAgg] =
      await Promise.all([
        IncidentModel.countDocuments(),
        IncidentModel.countDocuments({ status: 'open' }),
        IncidentModel.countDocuments({ severity: { $in: ['high', 'critical'] } }),
        IncidentModel.aggregate([
          { $match: { createdAt: { $gte: thirtyDaysAgo } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),
        IncidentModel.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
        IncidentModel.aggregate([
          { $group: { _id: '$toolName', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 6 },
        ]),
        IncidentModel.aggregate([
          { $group: { _id: '$department', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 6 },
        ]),
        ScanMetricModel.aggregate([
          { $group: { _id: null, totalScans: { $sum: 1 }, avgScore: { $avg: '$score' } } },
        ]),
      ]);

    for (const row of dailyAgg) {
      if (bucketMap.has(row._id)) bucketMap.set(row._id, row.count);
    }

    const sevCounts = new Map<string, number>(sevAgg.map((r) => [r._id, r.count]));
    const severityOrder: SeverityLevel[] = ['critical', 'high', 'medium', 'low'];

    return {
      databaseEngine: 'mongodb' as const,
      kpis: {
        totalIncidents,
        openIncidents,
        highCriticalIncidents,
        totalScans: scanAgg[0]?.totalScans ?? 0,
        avgScanScore: Math.round(scanAgg[0]?.avgScore ?? 0),
      },
      dailyTrend: buckets.map((b) => ({ ...b, count: bucketMap.get(b.date) ?? 0 })),
      bySeverity: severityOrder.map((severity) => ({ severity, count: sevCounts.get(severity) ?? 0 })),
      byTool: toolAgg.map((r) => ({ toolName: String(r._id), count: r.count })),
      byDepartment: deptAgg.map((r) => ({ department: String(r._id), count: r.count })),
    };
  }

  // Local aggregation implementation mirroring MongoDB pipeline
  const incidents = localStore.incidents;
  const scans = localStore.scans;

  for (const inc of incidents) {
    const dt = new Date(inc.createdAt);
    if (dt >= thirtyDaysAgo) {
      const key = dt.toISOString().slice(0, 10);
      if (bucketMap.has(key)) {
        bucketMap.set(key, (bucketMap.get(key) ?? 0) + 1);
      }
    }
  }

  const sevMap = new Map<SeverityLevel, number>([
    ['critical', 0],
    ['high', 0],
    ['medium', 0],
    ['low', 0],
  ]);
  const toolMap = new Map<string, number>();
  const deptMap = new Map<string, number>();

  for (const inc of incidents) {
    sevMap.set(inc.severity, (sevMap.get(inc.severity) ?? 0) + 1);
    toolMap.set(inc.toolName, (toolMap.get(inc.toolName) ?? 0) + 1);
    deptMap.set(inc.department, (deptMap.get(inc.department) ?? 0) + 1);
  }

  const totalScans = scans.length;
  const avgScanScore = totalScans
    ? Math.round(scans.reduce((acc, s) => acc + s.score, 0) / totalScans)
    : 0;

  return {
    databaseEngine: 'local-store' as const,
    kpis: {
      totalIncidents: incidents.length,
      openIncidents: incidents.filter((i) => i.status === 'open').length,
      highCriticalIncidents: incidents.filter((i) => i.severity === 'high' || i.severity === 'critical').length,
      totalScans,
      avgScanScore,
    },
    dailyTrend: buckets.map((b) => ({ ...b, count: bucketMap.get(b.date) ?? 0 })),
    bySeverity: (['critical', 'high', 'medium', 'low'] as SeverityLevel[]).map((severity) => ({
      severity,
      count: sevMap.get(severity) ?? 0,
    })),
    byTool: [...toolMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([toolName, count]) => ({ toolName, count })),
    byDepartment: [...deptMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([department, count]) => ({ department, count })),
  };
}
