/* Shared pure-JS date helper for deadline & Closing Soon calculations */
export function parsePortalDate(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  const ts = Date.parse(text);
  if (Number.isNaN(ts)) return null;
  return new Date(ts);
}

export function getDaysRemaining(rawDate) {
  const target = parsePortalDate(rawDate);
  if (!target) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const due = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function getJobDeadlineStatus(job) {
  const days = getDaysRemaining(job?.lastDate);
  if (days === null) return { label: job?.badge || 'New', variant: 'new', days: null };
  if (days < 0) return { label: 'Closed', variant: 'muted', days };
  if (days <= 7) return { label: days === 0 ? 'Closes Today' : 'Closing Soon', variant: 'urgent', days };
  if (days <= 21) return { label: 'Closing Soon', variant: 'warn', days };
  return { label: 'New', variant: 'new', days };
}
