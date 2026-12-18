import { useEffect, useRef } from 'react';

import type { AiFinding } from '@/types';
import { useLanguage } from '@/hooks/useLanguage';

import { SeverityBadge } from './SeverityBadge';
import { EvidenceCitation } from './EvidenceCitation';

interface Props {
  finding: AiFinding;
  /** Highlighted because a RailMind link named it. Display only. */
  focused?: boolean;
}

const TYPE_ICON: Record<string, string> = {
  compliance_pass: '✓',
  compliance_fail: '✕',
  alert: '!',
  insight: 'i',
  recommendation: '★',
};

export function FindingCard({ finding, focused = false }: Props) {
  const { t } = useLanguage();
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!focused || !ref.current) return;
    ref.current.scrollIntoView?.({ block: 'center' });
    ref.current.focus({ preventScroll: true });
  }, [focused]);
  return (
    <article
      ref={ref}
      id={`finding-${finding.id}`}
      tabIndex={focused ? -1 : undefined}
      aria-current={focused ? 'true' : undefined}
      className={`rounded-lg border bg-white p-4 ${
        focused
          ? 'border-vertex-600 ring-2 ring-vertex-100 focus:outline-none focus-visible:ring-vertex-500'
          : 'border-slate-200'
      }`}
    >
      {focused && (
        <p className="mb-2 text-[11px] font-semibold text-vertex-700">{t('railmind.linkedFinding')}</p>
      )}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600"
          >
            {TYPE_ICON[finding.finding_type] ?? '•'}
          </span>
          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-slate-900">{finding.title}</h4>
            <p className="text-[11px] uppercase tracking-wide text-slate-500">
              {t(`findingType.${finding.finding_type}`)}
            </p>
          </div>
        </div>
        <SeverityBadge severity={finding.severity} />
      </div>
      {finding.description && (
        <p className="mt-2 text-sm text-slate-700">{finding.description}</p>
      )}
      <EvidenceCitation finding={finding} />
    </article>
  );
}
