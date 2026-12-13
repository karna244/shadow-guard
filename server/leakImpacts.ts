export type LeakDataType =
  | 'database_url'
  | 'api_key'
  | 'password'
  | 'card_number'
  | 'aadhaar'
  | 'pan'
  | 'confidential'
  | 'email'
  | 'phone';

export interface ServerLeakImpactDetail {
  type: LeakDataType;
  title: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  cause: string;
  companyProblem: string;
  remediation: string;
}

export const SERVER_LEAK_IMPACTS: Record<LeakDataType, ServerLeakImpactDetail> = {
  database_url: {
    type: 'database_url',
    title: 'Database Connection URL',
    severity: 'critical',
    cause:
      'Connection strings embed live hostnames, database names, usernames, and passwords in plain text inside an external prompt log.',
    companyProblem:
      'External parties or leaked chat histories gain direct read/write access to production databases—causing full customer data theft, ransomware encryption, or silent financial record tampering.',
    remediation:
      'Strip hostnames and credentials using the redacted copy, rotate the database password immediately, and lock DB access behind private VPNs or IP allowlists.',
  },
  api_key: {
    type: 'api_key',
    title: 'API Key / Secret Token',
    severity: 'critical',
    cause:
      'Service keys (AWS, Stripe, GitHub, AI, or Bearer tokens) authenticate automated systems directly without requiring a human password or MFA prompt.',
    companyProblem:
      'Attackers can spin up unauthorized cloud servers, drain company billing quotas, download private source code repositories, or trigger fraudulent payment transactions.',
    remediation:
      'Revoke and regenerate the exposed token right away, audit API billing/access logs, and never paste live keys into public AI tools.',
  },
  password: {
    type: 'password',
    title: 'Password / Private Key',
    severity: 'critical',
    cause:
      'Hardcoded passwords or SSH/TLS private keys hand external AI retention logs the exact cryptographic proof required to impersonate staff or servers.',
    companyProblem:
      'Enables account takeover, lateral movement across corporate infrastructure, encrypted traffic interception, and costly mandatory breach notifications.',
    remediation:
      'Reset the password or revoke the private key pair immediately, terminate active sessions, and replace secrets with placeholder variables before prompting.',
  },
  card_number: {
    type: 'card_number',
    title: 'Payment Card Number',
    severity: 'critical',
    cause:
      'Pasting unmasked 13–19 digit primary account numbers into public AI chats bypasses payment tokenization and secure vault isolation.',
    companyProblem:
      'Violates PCI-DSS compliance rules—exposing the company to heavy card-network fines, merchant account suspension, fraudulent chargebacks, and severe reputational loss.',
    remediation:
      'Use masked test card numbers or the redacted prompt copy, and alert Finance/Compliance immediately if a real customer card was already submitted.',
  },
  aadhaar: {
    type: 'aadhaar',
    title: 'Aadhaar Number',
    severity: 'high',
    cause:
      '12-digit national identity numbers are permanent personal identifiers tied to individuals and cannot be reset or rotated like passwords.',
    companyProblem:
      'Triggers statutory penalties under India’s DPDP Act and Aadhaar regulations, exposes customers or staff to identity fraud, and damages regulatory trust.',
    remediation:
      'Redact Aadhaar digits before sending any draft and log an internal privacy incident report if live citizen data was already shared.',
  },
  pan: {
    type: 'pan',
    title: 'PAN Identifier',
    severity: 'high',
    cause:
      'Permanent Account Numbers directly link to tax records, banking profiles, and corporate KYC filings inside third-party model logs.',
    companyProblem:
      'Enables fraudulent loan applications, unauthorized tax or financial impersonation, and regulatory compliance violations for mishandling verified KYC records.',
    remediation:
      'Swap real PAN strings for synthetic formats (e.g., XXXXX0000X) before prompting and restrict KYC workflows to approved enterprise tools.',
  },
  confidential: {
    type: 'confidential',
    title: 'Confidential / Internal Marking',
    severity: 'medium',
    cause:
      'Markings such as STRICTLY CONFIDENTIAL, TRADE SECRET, or NDA PROTECTED indicate unreleased business plans, M&A terms, or proprietary IP leaving company control.',
    companyProblem:
      'Public AI platforms may retain or review inputs—creating competitor intelligence leaks, insider-trading exposure, and legal breach of signed client NDAs.',
    remediation:
      'Remove proprietary figures and client names, or switch exclusively to an Approved enterprise AI tool with zero-data-retention guarantees.',
  },
  email: {
    type: 'email',
    title: 'Email Address',
    severity: 'medium',
    cause:
      'Real corporate or client email addresses reveal internal username patterns, key decision-makers, and verified active accounts.',
    companyProblem:
      'Fuels targeted spear-phishing, Business Email Compromise (BEC) wire fraud, and GDPR/privacy complaints over unauthorized contact disclosure.',
    remediation:
      'Replace real addresses with generic placeholders such as user@example.com before sending the prompt.',
  },
  phone: {
    type: 'phone',
    title: 'Phone Number',
    severity: 'low',
    cause:
      'Direct employee or customer mobile numbers in AI prompts tie real-world personal contact channels to sensitive business workflows.',
    companyProblem:
      'Increases exposure to SIM-swapping, voice phishing (vishing), SMS MFA interception, and unwanted data-privacy disputes.',
    remediation:
      'Mask or replace phone numbers with dummy digits before pasting text into any AI assistant.',
  },
};
