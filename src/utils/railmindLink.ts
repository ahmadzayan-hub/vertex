import type { SupportedLanguage } from '@/utils/i18n';

/**
 * Links from RailMind Agent OS (RailMind ADR-004, Phase D).
 *
 * RailMind opens a submission with query parameters:
 *   /submissions/<id>?focus=<finding id>&rm_entity=<platform id>&rm_ref=<evidence key>&rm_lang=ar
 * `focus` is the VERTEX finding id. `rm_*` come from the Platform Contract.
 * A link opens a page and highlights a finding. It never changes data.
 */
export interface RailMindLink {
  /** VERTEX finding id to highlight. */
  focus: string | null;
  /** RailMind platform id (for example fnd_...), shown for traceability only. */
  platformEntity: string | null;
  /** Evidence reference key (sourceSystem:entityType:entityId). */
  platformRef: string | null;
  lang: SupportedLanguage | null;
  fromRailMind: boolean;
}

const SAFE_ID = /^[A-Za-z0-9._:-]{1,128}$/;
const safe = (value: string | null): string | null => (value && SAFE_ID.test(value) ? value : null);

export const NO_RAILMIND_LINK: RailMindLink = {
  focus: null,
  platformEntity: null,
  platformRef: null,
  lang: null,
  fromRailMind: false,
};

export function parseRailMindLink(search: string): RailMindLink {
  if (!search) return NO_RAILMIND_LINK;
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const raw = params.get('rm_lang');
  const lang: SupportedLanguage | null = raw === 'ar' || raw === 'en' ? raw : null;
  const platformEntity = safe(params.get('rm_entity'));
  const platformRef = safe(params.get('rm_ref'));
  return {
    focus: safe(params.get('focus')),
    platformEntity,
    platformRef,
    lang,
    fromRailMind: Boolean(platformEntity || platformRef || lang),
  };
}

/**
 * The RailMind address for "Back to RailMind", from VITE_RAILMIND_URL.
 * https only, or http on a loopback host. Anything else gives no link.
 */
export function railMindUrl(raw: string | undefined): string | null {
  if (!raw?.trim()) return null;
  try {
    const url = new URL(raw.trim());
    const loopback = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    if (!(url.protocol === 'https:' || (url.protocol === 'http:' && loopback))) return null;
    if (url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

/**
 * Where to go after sign-in. Keeps the query string and fragment of the page
 * the person asked for, so a RailMind link survives the login step. Only an
 * internal path is accepted.
 */
export function returnPath(from: { pathname?: string; search?: string; hash?: string } | undefined): string {
  const path = from?.pathname;
  if (!path || !path.startsWith('/') || path.startsWith('//') || path === '/login') return '/dashboard';
  return `${path}${from?.search ?? ''}${from?.hash ?? ''}`;
}
