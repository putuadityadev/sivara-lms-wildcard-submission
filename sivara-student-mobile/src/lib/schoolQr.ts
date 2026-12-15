// src/lib/schoolQr.ts
// Parse a school QR payload into a tenant slug (mobile-app-spec/modules-spec.md §1.3).
// Accepted formats:
//   1. sivara://school?tenant=<slug>
//   2. https://<slug>.sivara.id[/...]
//   3. bare slug matching ^[a-z0-9-]{2,63}$

const SLUG_RE = /^[a-z0-9-]{2,63}$/;
const RESERVED_SUBDOMAINS = new Set(['www', 'api', 'console', 'app', 'admin']);

function validSlug(value: string | null | undefined): string | null {
  const slug = (value || '').trim().toLowerCase();
  return SLUG_RE.test(slug) ? slug : null;
}

export function parseSchoolQr(raw: string): string | null {
  const data = (raw || '').trim();
  if (!data) return null;

  // 1. Custom scheme: sivara://school?tenant=<slug>
  const schemeMatch = /^sivara:\/\/school\/?\?(.*)$/i.exec(data);
  if (schemeMatch) {
    // Parse manually: React Native's URLSearchParams does not implement get() on all versions.
    const tenant = /(?:^|&)tenant=([^&#]*)/i.exec(schemeMatch[1]);
    if (!tenant) return null;
    try {
      return validSlug(decodeURIComponent(tenant[1]));
    } catch {
      return null;
    }
  }

  // 2. Web URL: https://<slug>.sivara.id/...
  const urlMatch = /^https?:\/\/([a-z0-9-]+)\.sivara\.id(?::\d+)?(?:[/?#].*)?$/i.exec(data);
  if (urlMatch) {
    const sub = urlMatch[1].toLowerCase();
    return RESERVED_SUBDOMAINS.has(sub) ? null : validSlug(sub);
  }

  // 3. Bare slug
  return validSlug(data);
}
