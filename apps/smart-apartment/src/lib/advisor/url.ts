/**
 * Validates a developer-website address before it is placed in an iframe or link.
 * Only https URLs with a host are accepted. javascript:, data:, file:, http: and credentials in the URL are rejected.
 * Returns the normalised URL, or null.
 */
export function safeHttpsUrl(raw: string): string | null {
  const t = raw.trim();
  if (!t) return null;
  let u: URL;
  try {
    u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || !u.hostname || u.username || u.password) return null;
  if (!/\./.test(u.hostname)) return null;
  return u.toString();
}
