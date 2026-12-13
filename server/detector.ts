import { SERVER_LEAK_IMPACTS, type LeakDataType } from './leakImpacts';

export type FindingType = LeakDataType;

export type Severity = 'low' | 'medium' | 'high' | 'critical';

export interface FindingMatch {
  id: string;
  type: FindingType;
  label: string;
  severity: Severity;
  weight: number;
  start: number;
  end: number;
  preview: string;
  replacement: string;
  cause: string;
  companyProblem: string;
  remediation: string;
}

export interface DetectionOutput {
  score: number;
  riskLevel: 'safe' | Severity;
  findings: FindingMatch[];
  redactedText: string;
}

function luhnCheck(rawDigits: string): boolean {
  const digits = rawDigits.replace(/[\s-]/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = parseInt(digits[i], 10);
    if (Number.isNaN(d)) return false;
    if (shouldDouble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function maskPreview(text: string): string {
  if (text.length <= 6) return '••••••';
  return `${text.slice(0, 3)}••••${text.slice(-2)}`;
}

interface RuleDef {
  type: FindingType;
  label: string;
  severity: Severity;
  weight: number;
  replacement: string;
  regex: RegExp;
  validate?: (matchText: string, fullText: string, index: number) => boolean;
}

const RULES: RuleDef[] = [
  {
    type: 'database_url',
    label: 'Database Connection URL',
    severity: 'critical',
    weight: 38,
    replacement: '[REDACTED:DB_URL]',
    regex: /\b(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql|redis|mssql|amqp):\/\/[^\s"'`<>]+/gi,
  },
  {
    type: 'api_key',
    label: 'API Key / Secret Token',
    severity: 'critical',
    weight: 36,
    replacement: '[REDACTED:API_KEY]',
    regex:
      /\b(?:sk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{16,}|AKIA[0-9A-Z]{16}|gh[pou]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AIza[0-9A-Za-z_-]{30,}|xox[baprs]-[0-9A-Za-z-]{10,}|rk_live_[0-9A-Za-z]{16,}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})\b/g,
  },
  {
    type: 'api_key',
    label: 'Bearer / API Key Assignment',
    severity: 'high',
    weight: 30,
    replacement: '[REDACTED:API_KEY]',
    regex: /(?:api[_-]?key|access[_-]?token|secret[_-]?key|authorization)\s*[:=]\s*["']?(?:Bearer\s+)?[A-Za-z0-9._-]{12,}["']?/gi,
  },
  {
    type: 'password',
    label: 'Private Key Block',
    severity: 'critical',
    weight: 42,
    replacement: '[REDACTED:PRIVATE_KEY]',
    regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----[\s\S]*?-----END (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/g,
  },
  {
    type: 'password',
    label: 'Password / Credential',
    severity: 'critical',
    weight: 34,
    replacement: '[REDACTED:PASSWORD]',
    regex: /\b(?:password|passwd|pwd|db_pass|secret)\s*[:=]\s*["']?[^\s"'`,;]{4,}["']?/gi,
  },
  {
    type: 'card_number',
    label: 'Payment Card Number',
    severity: 'critical',
    weight: 32,
    replacement: '[REDACTED:CARD]',
    regex: /\b(?:\d{4}[\s-]?){3}\d{3,4}\b/g,
    validate: (m) => luhnCheck(m),
  },
  {
    type: 'aadhaar',
    label: 'Aadhaar Number',
    severity: 'high',
    weight: 28,
    replacement: '[REDACTED:AADHAAR]',
    regex: /\b[2-9][0-9]{3}[\s-][0-9]{4}[\s-][0-9]{4}\b|\b[2-9][0-9]{11}\b/g,
    validate: (m, fullText, idx) => {
      const digits = m.replace(/[\s-]/g, '');
      if (digits.length !== 12) return false;
      // Avoid flagging valid 13-16 digit card prefixes or obvious phone formats with +
      if (idx > 0 && fullText[idx - 1] === '+') return false;
      return true;
    },
  },
  {
    type: 'pan',
    label: 'PAN Identifier',
    severity: 'high',
    weight: 26,
    replacement: '[REDACTED:PAN]',
    regex: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g,
  },
  {
    type: 'confidential',
    label: 'Confidentiality Marking',
    severity: 'medium',
    weight: 20,
    replacement: '[REDACTED:CONFIDENTIAL_TAG]',
    regex: /\b(?:STRICTLY\s+CONFIDENTIAL|CONFIDENTIAL|INTERNAL\s+USE\s+ONLY|INTERNAL\s+ONLY|DO\s+NOT\s+DISTRIBUTE|PROPRIETARY\s+AND\s+CONFIDENTIAL|TRADE\s+SECRET|RESTRICTED\s+ACCESS|NDA\s+PROTECTED)\b/gi,
  },
  {
    type: 'email',
    label: 'Email Address',
    severity: 'medium',
    weight: 12,
    replacement: '[REDACTED:EMAIL]',
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
  },
  {
    type: 'phone',
    label: 'Phone Number',
    severity: 'low',
    weight: 10,
    replacement: '[REDACTED:PHONE]',
    regex: /(?:\+?\d{1,3}[\s.-])?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}\b|\+91[\s-]?\d{10}\b/g,
  },
];

const SEVERITY_RANK: Record<Severity, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

export function analyzePrompt(inputText: string): DetectionOutput {
  const text = inputText ?? '';
  if (!text.trim()) {
    return {
      score: 0,
      riskLevel: 'safe',
      findings: [],
      redactedText: text,
    };
  }

  const rawMatches: FindingMatch[] = [];
  let counter = 0;

  for (const rule of RULES) {
    const flags = rule.regex.flags.includes('g') ? rule.regex.flags : `${rule.regex.flags}g`;
    const rx = new RegExp(rule.regex.source, flags);
    let m: RegExpExecArray | null;
    while ((m = rx.exec(text)) !== null) {
      const matchText = m[0];
      const start = m.index;
      const end = start + matchText.length;
      if (rule.validate && !rule.validate(matchText, text, start)) {
        continue;
      }
      counter += 1;
      const impact = SERVER_LEAK_IMPACTS[rule.type];
      rawMatches.push({
        id: `f_${counter}`,
        type: rule.type,
        label: rule.label,
        severity: rule.severity,
        weight: rule.weight,
        start,
        end,
        preview: maskPreview(matchText),
        replacement: rule.replacement,
        cause: impact.cause,
        companyProblem: impact.companyProblem,
        remediation: impact.remediation,
      });
    }
  }

  // Deduplicate overlapping matches: prefer higher severity, then longer span
  rawMatches.sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    const sevDiff = SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity];
    if (sevDiff !== 0) return sevDiff;
    return b.end - b.start - (a.end - a.start);
  });

  const resolved: FindingMatch[] = [];
  for (const candidate of rawMatches) {
    const overlapsIdx = resolved.findIndex(
      (existing) => candidate.start < existing.end && candidate.end > existing.start,
    );
    if (overlapsIdx === -1) {
      resolved.push(candidate);
    } else {
      const existing = resolved[overlapsIdx];
      const candRank = SEVERITY_RANK[candidate.severity];
      const existRank = SEVERITY_RANK[existing.severity];
      if (
        candRank > existRank ||
        (candRank === existRank && candidate.end - candidate.start > existing.end - existing.start)
      ) {
        resolved[overlapsIdx] = candidate;
      }
    }
  }

  resolved.sort((a, b) => a.start - b.start);

  // Build redacted text
  let redacted = '';
  let cursor = 0;
  for (const item of resolved) {
    redacted += text.slice(cursor, item.start);
    redacted += item.replacement;
    cursor = item.end;
  }
  redacted += text.slice(cursor);

  // Compute capped score (diminishing returns for repeated items of same type)
  const typeCounts = new Map<FindingType, number>();
  let totalPoints = 0;
  for (const f of resolved) {
    const seen = typeCounts.get(f.type) ?? 0;
    const factor = seen === 0 ? 1 : seen === 1 ? 0.55 : 0.25;
    totalPoints += Math.round(f.weight * factor);
    typeCounts.set(f.type, seen + 1);
  }
  const score = Math.min(100, totalPoints);

  let riskLevel: DetectionOutput['riskLevel'] = 'safe';
  if (score >= 75) riskLevel = 'critical';
  else if (score >= 45) riskLevel = 'high';
  else if (score >= 20) riskLevel = 'medium';
  else if (score > 0) riskLevel = 'low';

  return {
    score,
    riskLevel,
    findings: resolved,
    redactedText: redacted,
  };
}
