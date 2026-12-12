import { describe, it, expect } from 'vitest';

import { resolveAiProvider } from '@/services/ai/provider';

describe('resolveAiProvider', () => {
  it('defaults to mock only in development', () => {
    expect(resolveAiProvider(undefined, false)).toBe('mock');
    expect(resolveAiProvider('', false)).toBe('mock');
  });

  it('fails closed (unconfigured) when unset in production', () => {
    expect(resolveAiProvider(undefined, true)).toBe('unconfigured');
    expect(resolveAiProvider('  ', true)).toBe('unconfigured');
  });

  it('honours explicit values, including banner-labelled mock', () => {
    expect(resolveAiProvider('edge', true)).toBe('edge');
    expect(resolveAiProvider('mock', true)).toBe('mock');
    expect(resolveAiProvider(' Edge ', true)).toBe('edge');
  });

  it('treats unknown values as unconfigured, never as mock', () => {
    expect(resolveAiProvider('banana', false)).toBe('unconfigured');
    expect(resolveAiProvider('banana', true)).toBe('unconfigured');
  });
});
