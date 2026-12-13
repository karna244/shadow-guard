import express from 'express';
import {
  attachOptionalUser,
  clearAuthCookie,
  hashPassword,
  requireAdmin,
  requireAuth,
  setAuthCookie,
  signAuthToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './auth';
import {
  createIncident,
  createSafePromptShare,
  createToolPolicy,
  createUser,
  deleteIncident,
  findUserByEmail,
  getAnalyticsSummary,
  getDatabaseEngine,
  hasAnyAdmin,
  initDatabase,
  listAdminActions,
  listIncidents,
  listSafePromptSharesForUser,
  listToolPolicies,
  listUserScans,
  listUsersDirectory,
  recordAdminAction,
  recordScanMetric,
  updateIncidentStatus,
  updateToolPolicy,
  type IncidentStatus,
  type SeverityLevel,
  type ShareRecipientScope,
  type ToolStatus,
} from './db';
import { analyzePrompt } from './detector';

function asNonEmptyString(value: unknown, maxLen = 400): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLen) return null;
  return trimmed;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

let cachedAppPromise: Promise<express.Express> | null = null;

export function getApiApp(): Promise<express.Express> {
  if (cachedAppPromise) return cachedAppPromise;
  cachedAppPromise = createApiApp().catch((err) => {
    cachedAppPromise = null;
    throw err;
  });
  return cachedAppPromise;
}

export async function createApiApp(): Promise<express.Express> {
  await initDatabase();

  const app = express();
  app.set('trust proxy', 1);
  const jsonParser = express.json({ limit: '1mb' });
  app.use((req, res, next) => {
    if (req.body !== undefined && req.body !== null) {
      if (typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
        next();
        return;
      }
      if (typeof req.body === 'string') {
        try {
          req.body = JSON.parse(req.body);
          next();
          return;
        } catch {
          // Fall through to standard parser
        }
      }
    }
    if (req.readableEnded) {
      next();
      return;
    }
    jsonParser(req, res, next);
  });
  app.use(attachOptionalUser);

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, database: getDatabaseEngine() });
  });

  // Auth Bootstrap Status
  app.get('/api/auth/bootstrap-status', async (_req, res) => {
    try {
      const adminExists = await hasAnyAdmin();
      res.json({ adminExists });
    } catch {
      res.status(500).json({ error: 'Unable to check workspace initialization status' });
    }
  });

  // First-Run One-Time Admin Setup
  app.post('/api/auth/setup-admin', async (req, res) => {
    try {
      const alreadyClaimed = await hasAnyAdmin();
      if (alreadyClaimed) {
        res.status(409).json({ error: 'Workspace administrator has already been initialized.' });
        return;
      }

      const name = asNonEmptyString(req.body?.name, 80);
      const email = asNonEmptyString(req.body?.email, 160)?.toLowerCase() ?? null;
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const department = asNonEmptyString(req.body?.department, 60) || 'Security Operations';

      if (!name || !email || !isValidEmail(email) || password.length < 8) {
        res.status(400).json({
          error: 'Provide a valid name, email address, and a password of at least 8 characters.',
        });
        return;
      }

      const existing = await findUserByEmail(email);
      if (existing) {
        res.status(409).json({ error: 'An account with this email already exists.' });
        return;
      }

      const passwordHash = await hashPassword(password);
      const user = await createUser({
        name,
        email,
        passwordHash,
        role: 'admin',
        department,
      });

      const token = signAuthToken({
        sub: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department,
      });
      setAuthCookie(req, res, token);

      res.status(201).json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          createdAt: user.createdAt,
        },
      });
    } catch {
      res.status(500).json({ error: 'Failed to initialize administrator account' });
    }
  });

  // Employee Registration
  app.post('/api/auth/register', async (req, res) => {
    try {
      const name = asNonEmptyString(req.body?.name, 80);
      const email = asNonEmptyString(req.body?.email, 160)?.toLowerCase() ?? null;
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const department = asNonEmptyString(req.body?.department, 60) || 'Engineering';

      if (!name || !email || !isValidEmail(email) || password.length < 6) {
        res.status(400).json({
          error: 'Valid name, email address, and password (min 6 characters) are required.',
        });
        return;
      }

      const existing = await findUserByEmail(email);
      if (existing) {
        res.status(409).json({ error: 'An account with this email is already registered.' });
        return;
      }

      const passwordHash = await hashPassword(password);
      const user = await createUser({
        name,
        email,
        passwordHash,
        role: 'employee',
        department,
      });

      const token = signAuthToken({
        sub: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department,
      });
      setAuthCookie(req, res, token);

      res.status(201).json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          createdAt: user.createdAt,
        },
      });
    } catch {
      res.status(500).json({ error: 'Registration failed' });
    }
  });

  // Login
  app.post('/api/auth/login', async (req, res) => {
    try {
      const email = asNonEmptyString(req.body?.email, 160)?.toLowerCase() ?? null;
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }

      const user = await findUserByEmail(email);
      if (!user) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const valid = await verifyPassword(password, user.passwordHash);
      if (!valid) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const token = signAuthToken({
        sub: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department,
      });
      setAuthCookie(req, res, token);

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          createdAt: user.createdAt,
        },
      });
    } catch {
      res.status(500).json({ error: 'Sign in failed' });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    clearAuthCookie(req, res);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', (req: AuthenticatedRequest, res) => {
    if (!req.user) {
      res.json({ user: null });
      return;
    }
    res.json({
      user: {
        id: req.user.sub,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        department: req.user.department,
        createdAt: new Date().toISOString(),
      },
    });
  });

  // Prompt Scanner
  app.post('/api/scan', async (req: AuthenticatedRequest, res) => {
    try {
      const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt : '';
      if (!prompt.trim()) {
        res.status(400).json({ error: 'Enter or paste a draft prompt to scan.' });
        return;
      }
      if (prompt.length > 32000) {
        res.status(400).json({ error: 'Draft prompt exceeds 32,000 character limit.' });
        return;
      }

      const result = analyzePrompt(prompt);
      const uniqueTypes = [...new Set(result.findings.map((f) => f.type))];

      await recordScanMetric({
        userId: req.user?.sub,
        userName: req.user?.name,
        department: req.user?.department || 'Public Preview',
        score: result.score,
        severity: result.riskLevel,
        findingTypes: uniqueTypes,
        redactedPreview: req.user ? result.redactedText.slice(0, 600) : undefined,
      });

      res.json({
        ...result,
        savedTelemetry: true,
      });
    } catch {
      res.status(500).json({ error: 'Failed to scan draft prompt' });
    }
  });

  // AI Tool Policies
  app.get('/api/tools', async (_req, res) => {
    try {
      const tools = await listToolPolicies();
      res.json({ tools });
    } catch {
      res.status(500).json({ error: 'Failed to load AI tool policies' });
    }
  });

  app.post('/api/tools', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const name = asNonEmptyString(req.body?.name, 80);
      const vendor = asNonEmptyString(req.body?.vendor, 80);
      const category = asNonEmptyString(req.body?.category, 60) || 'General LLM';
      const status = req.body?.status as ToolStatus;
      const guidance = asNonEmptyString(req.body?.guidance, 400);

      if (!name || !vendor || !guidance || !['approved', 'restricted', 'blocked'].includes(status)) {
        res.status(400).json({ error: 'Valid tool name, vendor, status, and guidance are required.' });
        return;
      }

      const riskLevel: 'low' | 'medium' | 'high' =
        status === 'approved' ? 'low' : status === 'restricted' ? 'medium' : 'high';

      const tool = await createToolPolicy({
        name,
        vendor,
        category,
        status,
        riskLevel,
        guidance,
      });

      if (req.user) {
        await recordAdminAction({
          adminId: req.user.sub,
          adminName: req.user.name,
          actionType: 'tool_created',
          targetLabel: tool.name,
          detail: `Added AI tool under "${tool.status}" policy (${tool.vendor}).`,
        });
      }

      res.status(201).json({ tool });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message || 'Could not add tool policy' });
    }
  });

  app.patch('/api/tools/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const id = String(req.params.id);
      const status = req.body?.status as ToolStatus | undefined;
      const guidance = typeof req.body?.guidance === 'string' ? req.body.guidance.trim() : undefined;

      if (status && !['approved', 'restricted', 'blocked'].includes(status)) {
        res.status(400).json({ error: 'Invalid tool status.' });
        return;
      }

      const updates: { status?: ToolStatus; riskLevel?: 'low' | 'medium' | 'high'; guidance?: string } = {};
      if (status) {
        updates.status = status;
        updates.riskLevel = status === 'approved' ? 'low' : status === 'restricted' ? 'medium' : 'high';
      }
      if (guidance) {
        updates.guidance = guidance.slice(0, 400);
      }

      const updated = await updateToolPolicy(id, updates);
      if (!updated) {
        res.status(404).json({ error: 'Tool policy not found' });
        return;
      }

      if (req.user) {
        await recordAdminAction({
          adminId: req.user.sub,
          adminName: req.user.name,
          actionType: 'tool_updated',
          targetLabel: updated.name,
          detail: status
            ? `Changed policy tier to "${status}".`
            : 'Updated policy usage guidance.',
        });
      }

      res.json({ tool: updated });
    } catch {
      res.status(500).json({ error: 'Failed to update tool policy' });
    }
  });

  // Incident Reporting
  app.get('/api/incidents', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const isAdmin = req.user?.role === 'admin';
      const incidents = await listIncidents(isAdmin ? {} : { reporterId: req.user!.sub });
      res.json({ incidents });
    } catch {
      res.status(500).json({ error: 'Failed to load incidents' });
    }
  });

  app.post('/api/incidents', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const toolName = asNonEmptyString(req.body?.toolName, 80);
      const department = asNonEmptyString(req.body?.department, 60) || req.user!.department;
      const dataCategory = asNonEmptyString(req.body?.dataCategory, 100);
      const severity = req.body?.severity as SeverityLevel;
      const summary = asNonEmptyString(req.body?.summary, 800);

      if (
        !toolName ||
        !dataCategory ||
        !summary ||
        !['low', 'medium', 'high', 'critical'].includes(severity)
      ) {
        res.status(400).json({ error: 'All incident fields and a valid severity are required.' });
        return;
      }

      const incident = await createIncident({
        reporterId: req.user!.sub,
        reporterName: req.user!.name,
        department,
        toolName,
        dataCategory,
        severity,
        summary,
      });

      res.status(201).json({ incident });
    } catch {
      res.status(500).json({ error: 'Failed to submit incident report' });
    }
  });

  app.patch('/api/incidents/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const id = String(req.params.id);
      const status = req.body?.status as IncidentStatus;
      if (!['open', 'investigating', 'resolved'].includes(status)) {
        res.status(400).json({ error: 'Invalid status value.' });
        return;
      }

      const incident = await updateIncidentStatus(id, status);
      if (!incident) {
        res.status(404).json({ error: 'Incident not found' });
        return;
      }

      if (req.user) {
        await recordAdminAction({
          adminId: req.user.sub,
          adminName: req.user.name,
          actionType: 'incident_status',
          targetLabel: `${incident.toolName} (${incident.department})`,
          detail: `Updated incident by ${incident.reporterName} to "${status}".`,
        });
      }

      res.json({ incident });
    } catch {
      res.status(500).json({ error: 'Failed to update incident status' });
    }
  });

  app.delete('/api/incidents/:id', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const id = String(req.params.id);
      const existing = (await listIncidents({})).find((i) => i.id === id);
      const removed = await deleteIncident(id);
      if (!removed) {
        res.status(404).json({ error: 'Incident not found' });
        return;
      }

      if (req.user) {
        await recordAdminAction({
          adminId: req.user.sub,
          adminName: req.user.name,
          actionType: 'incident_deleted',
          targetLabel: existing ? `${existing.toolName} (${existing.department})` : id,
          detail: existing
            ? `Removed ${existing.severity} incident report submitted by ${existing.reporterName}.`
            : 'Deleted incident record.',
        });
      }

      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete incident' });
    }
  });

  // Admin directory + sharing sanitized Safe Prompts
  app.get('/api/users/directory', requireAdmin, async (_req, res) => {
    try {
      const users = await listUsersDirectory();
      res.json({ users });
    } catch {
      res.status(500).json({ error: 'Failed to load user directory' });
    }
  });

  app.post('/api/safe-prompts', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const currentUser = req.user!;
      const title = asNonEmptyString(req.body?.title, 120);
      const rawPrompt = typeof req.body?.safePrompt === 'string' ? req.body.safePrompt.trim() : '';
      const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 400) : '';
      const recipientScope = req.body?.recipientScope as ShareRecipientScope;
      const recipientId = typeof req.body?.recipientId === 'string' ? req.body.recipientId.trim() : undefined;
      const recipientDepartment =
        typeof req.body?.recipientDepartment === 'string' ? req.body.recipientDepartment.trim() : undefined;

      if (!title || !rawPrompt || !['all', 'department', 'user'].includes(recipientScope)) {
        res.status(400).json({ error: 'Title, prompt text, and valid recipient scope are required.' });
        return;
      }

      if (rawPrompt.length > 16000) {
        res.status(400).json({ error: 'Safe prompt exceeds 16,000 character limit.' });
        return;
      }

      const sanitized = analyzePrompt(rawPrompt).redactedText;

      let resolvedRecipientName: string | undefined;
      let resolvedRecipientDept = recipientDepartment;
      if (recipientScope === 'user') {
        if (!recipientId) {
          res.status(400).json({ error: 'Please select an employee or intern recipient.' });
          return;
        }
        const directory = await listUsersDirectory();
        const target = directory.find((u) => u.id === recipientId);
        if (!target) {
          res.status(404).json({ error: 'Selected recipient user was not found.' });
          return;
        }
        resolvedRecipientName = `${target.name} (${target.department})`;
        resolvedRecipientDept = target.department;
      } else if (recipientScope === 'department' && !resolvedRecipientDept) {
        res.status(400).json({ error: 'Please choose a target department.' });
        return;
      }

      const share = await createSafePromptShare({
        senderId: currentUser.sub,
        senderName: currentUser.name,
        recipientScope,
        recipientId: recipientScope === 'user' ? recipientId : undefined,
        recipientName: resolvedRecipientName,
        recipientDepartment: recipientScope === 'department' ? resolvedRecipientDept : undefined,
        title,
        safePrompt: sanitized,
        note: note || undefined,
      });

      const targetDesc =
        recipientScope === 'all'
          ? 'All Employees & Interns'
          : recipientScope === 'department'
            ? `${resolvedRecipientDept} Department`
            : resolvedRecipientName || 'Specific User';

      await recordAdminAction({
        adminId: currentUser.sub,
        adminName: currentUser.name,
        actionType: 'prompt_shared',
        targetLabel: share.title,
        detail: `Sent safe redacted prompt to ${targetDesc}.`,
      });

      res.status(201).json({ share });
    } catch {
      res.status(500).json({ error: 'Failed to send safe prompt' });
    }
  });

  // Profile & History
  app.get('/api/profile/history', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const currentUser = req.user!;
      const [dbUser, scanHistory, myIncidents, allIncidents, adminWorkHistory, sharedPrompts] = await Promise.all([
        findUserByEmail(currentUser.email),
        listUserScans(currentUser.sub),
        listIncidents({ reporterId: currentUser.sub }),
        currentUser.role === 'admin' ? listIncidents({}) : Promise.resolve([]),
        currentUser.role === 'admin' ? listAdminActions(currentUser.sub) : Promise.resolve([]),
        listSafePromptSharesForUser({
          userId: currentUser.sub,
          department: currentUser.department,
          role: currentUser.role,
        }),
      ]);

      const pendingWorks =
        currentUser.role === 'admin'
          ? allIncidents.filter((inc) => inc.status === 'open' || inc.status === 'investigating')
          : [];

      const totalScans = scanHistory.length;
      const avgRiskScore = totalScans
        ? Math.round(scanHistory.reduce((sum, s) => sum + s.score, 0) / totalScans)
        : 0;
      const highRiskScans = scanHistory.filter(
        (s) => s.severity === 'high' || s.severity === 'critical',
      ).length;

      res.json({
        profile: {
          id: currentUser.sub,
          name: dbUser?.name ?? currentUser.name,
          email: dbUser?.email ?? currentUser.email,
          role: currentUser.role,
          department: dbUser?.department ?? currentUser.department,
          createdAt: dbUser?.createdAt ?? new Date().toISOString(),
        },
        stats: {
          totalScans,
          avgRiskScore,
          highRiskScans,
          incidentsSubmitted: myIncidents.length,
          pendingWorksCount: pendingWorks.length,
          completedActionsCount: adminWorkHistory.length,
          sharedPromptsCount: sharedPrompts.length,
        },
        scanHistory,
        myIncidents,
        pendingWorks,
        adminWorkHistory,
        sharedPrompts,
      });
    } catch {
      res.status(500).json({ error: 'Failed to load profile history' });
    }
  });

  // Admin Analytics
  app.get('/api/analytics', requireAdmin, async (_req, res) => {
    try {
      const summary = await getAnalyticsSummary();
      res.json(summary);
    } catch {
      res.status(500).json({ error: 'Failed to compute analytics aggregations' });
    }
  });

  // Global JSON error fallback so Express never emits non-JSON 500 pages
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Unhandled API error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: (err as Error)?.message || 'Internal server error' });
    }
  });

  return app;
}
