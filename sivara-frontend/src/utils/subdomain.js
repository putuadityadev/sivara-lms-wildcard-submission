/**
 * SIVARA LMS — Multi-Tenant Subdomain Utility
 *
 * Identifies whether current request originates from the Console control plane
 * (e.g. console.localhost:3000, console.sivara.id) or a school tenant (e.g. spensixkita.localhost:3000).
 */

export const isConsoleSubdomain = () => {
  if (typeof window === 'undefined') return false;

  const hostname = window.location.hostname.toLowerCase();

  // Subdomain 'console.*' (e.g., console.localhost, console.sivara.id)
  if (hostname === 'console.localhost' || hostname.startsWith('console.')) {
    return true;
  }

  // Allow URL search param '?portal=console' for local testing without modifying hosts file
  const searchParams = new URLSearchParams(window.location.search);
  if (searchParams.get('portal') === 'console') {
    return true;
  }

  return false;
};

export const getTenantSlug = () => {
  if (typeof window === 'undefined') return 'spensixkita';

  const hostname = window.location.hostname.toLowerCase();
  const parts = hostname.split('.');

  if (parts.length >= 2 && parts[parts.length - 1] === 'localhost') {
    return parts[0];
  }

  if (parts.length >= 3) {
    return parts[0];
  }

  return 'spensixkita';
};

