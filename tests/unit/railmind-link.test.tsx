import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';

import i18n from '@/utils/i18n';
import { FindingCard } from '@/components/submissions/FindingCard';
import { RailMindLanguage } from '@/hooks/useRailMindLink';
import { NO_RAILMIND_LINK, parseRailMindLink, railMindUrl, returnPath } from '@/utils/railmindLink';
import type { AiFinding } from '@/types';

beforeAll(async () => {
  await i18n.changeLanguage('en');
});
afterEach(async () => {
  cleanup();
  await i18n.changeLanguage('en');
});

const finding = {
  id: 'f0000000-0000-4000-8000-000000000001',
  submission_id: 'DEMO-SUBMISSION-2026-08',
  finding_type: 'compliance_fail',
  severity: 'high',
  title: 'Reported availability does not match the platform KPI',
  description: null,
  contract_clause_ref: null,
  evidence_extract: null,
  evidence_level: 'direct',
  source_citation: null,
  confidence_percent: 90,
  requires_action: true,
  ai_model_used: 'mock',
  prompt_version: 'test',
} as unknown as AiFinding;

describe('parseRailMindLink', () => {
  it('reads focus and platform parameters', () => {
    const link = parseRailMindLink('?focus=f0000000-0000-4000-8000-000000000001&rm_entity=fnd_01M1TXDCT00000000000000001&rm_ref=vertex%3Afinding%3Afnd_01M1TXDCT00000000000000001&rm_lang=ar');
    expect(link).toEqual({
      focus: 'f0000000-0000-4000-8000-000000000001',
      platformEntity: 'fnd_01M1TXDCT00000000000000001',
      platformRef: 'vertex:finding:fnd_01M1TXDCT00000000000000001',
      lang: 'ar',
      fromRailMind: true,
    });
  });

  it('ignores empty searches and drops unsafe values', () => {
    expect(parseRailMindLink('')).toEqual(NO_RAILMIND_LINK);
    const link = parseRailMindLink('?focus=%3Cscript%3E&rm_entity=a%20b&rm_lang=fr');
    expect(link.focus).toBeNull();
    expect(link.platformEntity).toBeNull();
    expect(link.lang).toBeNull();
    expect(link.fromRailMind).toBe(false);
  });
});

describe('railMindUrl', () => {
  it('accepts only https or loopback http', () => {
    expect(railMindUrl('https://railmind.example.test/')).toBe('https://railmind.example.test/');
    expect(railMindUrl('http://localhost:4173')).toBe('http://localhost:4173/');
    expect(railMindUrl('http://railmind.example.test')).toBeNull();
    expect(railMindUrl('javascript:alert(1)')).toBeNull();
    expect(railMindUrl('https://u:p@railmind.example.test')).toBeNull();
    expect(railMindUrl(undefined)).toBeNull();
  });
});

describe('returnPath', () => {
  it('keeps the query string and fragment of the requested page after sign-in', () => {
    expect(returnPath({ pathname: '/submissions/abc', search: '?focus=f1&rm_lang=ar', hash: '#x' })).toBe('/submissions/abc?focus=f1&rm_lang=ar#x');
    expect(returnPath({ pathname: '/kpi' })).toBe('/kpi');
  });

  it('never leaves the application', () => {
    expect(returnPath(undefined)).toBe('/dashboard');
    expect(returnPath({ pathname: '//evil.example.test/x' })).toBe('/dashboard');
    expect(returnPath({ pathname: 'https://evil.example.test' })).toBe('/dashboard');
    expect(returnPath({ pathname: '/login', search: '?a=1' })).toBe('/dashboard');
  });
});

describe('FindingCard from a RailMind link', () => {
  it('highlights and focuses the linked finding', () => {
    render(<FindingCard finding={finding} focused />);
    const card = document.getElementById(`finding-${finding.id}`)!;
    expect(card).toHaveAttribute('aria-current', 'true');
    expect(document.activeElement).toBe(card);
    expect(screen.getByText('Linked from RailMind')).toBeInTheDocument();
  });

  it('shows no highlight otherwise', () => {
    render(<FindingCard finding={finding} />);
    expect(document.getElementById(`finding-${finding.id}`)).not.toHaveAttribute('aria-current');
    expect(screen.queryByText('Linked from RailMind')).not.toBeInTheDocument();
  });
});

describe('RailMindLanguage', () => {
  it('switches to the language named by the link', async () => {
    render(
      <MemoryRouter initialEntries={['/submissions/abc?rm_lang=ar']}>
        <RailMindLanguage />
      </MemoryRouter>,
    );
    await waitFor(() => expect(i18n.resolvedLanguage).toBe('ar'));
  });

  it('applies the language while the person is on the sign-in page', () => {
    render(
      <MemoryRouter initialEntries={[{ pathname: '/login', state: { from: { pathname: '/submissions/abc', search: '?rm_lang=ar' } } }]}>
        <Routes>
          <Route path="/login" element={<RailMindLanguage />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(i18n.resolvedLanguage).toBe('ar');
  });
});
