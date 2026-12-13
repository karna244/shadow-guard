import { Send, ShieldCheck, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { DirectoryUser, ShareRecipientScope } from '../types';
import { api } from '../utils/api';

interface ShareSafePromptModalProps {
  isOpen: boolean;
  initialPrompt: string;
  onClose: () => void;
  onSent?: () => void;
}

const DEPARTMENTS = [
  'Engineering',
  'Security Operations',
  'Finance',
  'Human Resources',
  'Legal',
  'Sales',
  'Operations',
  'Marketing',
];

export function ShareSafePromptModal({
  isOpen,
  initialPrompt,
  onClose,
  onSent,
}: ShareSafePromptModalProps) {
  const [title, setTitle] = useState('Approved Redacted Prompt Template');
  const [safePrompt, setSafePrompt] = useState(initialPrompt);
  const [note, setNote] = useState('');
  const [recipientScope, setRecipientScope] = useState<ShareRecipientScope>('all');
  const [recipientDepartment, setRecipientDepartment] = useState('Engineering');
  const [recipientId, setRecipientId] = useState('');
  const [directory, setDirectory] = useState<DirectoryUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSafePrompt(initialPrompt);
    setError(null);
    setSuccess(false);
    setLoadingUsers(true);
    api
      .getUsersDirectory()
      .then((res) => {
        setDirectory(res.users);
        const nonAdmin = res.users.find((u) => u.role !== 'admin') ?? res.users[0];
        if (nonAdmin) setRecipientId(nonAdmin.id);
      })
      .catch(() => {})
      .finally(() => setLoadingUsers(false));
  }, [isOpen, initialPrompt]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !safePrompt.trim()) {
      setError('Enter both a title and the safe prompt text.');
      return;
    }
    setSending(true);
    try {
      await api.sendSafePrompt({
        title,
        safePrompt,
        note,
        recipientScope,
        recipientDepartment: recipientScope === 'department' ? recipientDepartment : undefined,
        recipientId: recipientScope === 'user' ? recipientId : undefined,
      });
      setSuccess(true);
      onSent?.();
      window.setTimeout(() => {
        onClose();
      }, 900);
    } catch (err) {
      setError((err as Error).message || 'Could not send safe prompt');
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Send Safe Prompt to Interns and Employees"
    >
      <div className="flex min-h-full items-center justify-center">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-floating dark:border-slate-800 dark:bg-[#111827]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Send Safe Prompt to Interns &amp; Employees
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Any residual secrets are automatically redacted on the server before delivery.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          {success ? (
            <div className="my-6 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <ShieldCheck className="mx-auto h-8 w-8 text-emerald-600 dark:text-emerald-400" />
              <p className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-white">
                Safe Prompt Delivered
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Recipients can copy it immediately in their Profile &amp; History dashboard.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Prompt Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Safe Bug Debugging Template"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Send To
                </label>
                <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(
                    [
                      ['all', 'All Interns & Staff'],
                      ['department', 'Department'],
                      ['user', 'Specific Person'],
                    ] as const
                  ).map(([scope, label]) => (
                    <button
                      key={scope}
                      type="button"
                      onClick={() => setRecipientScope(scope)}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        recipientScope === scope
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {recipientScope === 'department' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Target Department
                  </label>
                  <select
                    value={recipientDepartment}
                    onChange={(e) => setRecipientDepartment(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {recipientScope === 'user' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Select Employee or Intern
                  </label>
                  {loadingUsers ? (
                    <p className="mt-1 text-xs text-slate-500">Loading directory...</p>
                  ) : directory.length === 0 ? (
                    <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                      No registered accounts found yet. Use &ldquo;All Interns &amp; Staff&rdquo; or &ldquo;Department&rdquo; instead.
                    </p>
                  ) : (
                    <select
                      value={recipientId}
                      onChange={(e) => setRecipientId(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    >
                      {directory.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.email}) · {u.department}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Safe Redacted Prompt
                </label>
                <textarea
                  rows={4}
                  value={safePrompt}
                  onChange={(e) => setSafePrompt(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Guidance Note (optional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Use this redacted version in Claude Enterprise only"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sending || (recipientScope === 'user' && !recipientId)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{sending ? 'Sending...' : 'Send Safe Prompt'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
