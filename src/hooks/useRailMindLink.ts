import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

import { useLanguage } from '@/hooks/useLanguage';
import { parseRailMindLink, type RailMindLink } from '@/utils/railmindLink';

/** The RailMind link carried by the current URL. */
export function useRailMindLink(): RailMindLink {
  const { search } = useLocation();
  return useMemo(() => parseRailMindLink(search), [search]);
}

/**
 * Applies `rm_lang` from a RailMind link, also while the person is on the
 * sign-in page (the requested page then sits in the router state).
 * Renders nothing.
 */
export function RailMindLanguage() {
  const location = useLocation();
  const { language, setLanguage } = useLanguage();
  const fromSearch = (location.state as { from?: { search?: string } } | null)?.from?.search ?? '';
  const lang = parseRailMindLink(location.search).lang ?? parseRailMindLink(fromSearch).lang;
  useEffect(() => {
    if (lang && lang !== language) setLanguage(lang);
    // Only a new link changes the language; a later manual switch is kept.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  return null;
}
