// AI provider resolution, kept dependency-free so the app shell can show a
// demo/unconfigured banner without pulling the mock analyzer into the
// initial bundle.
//
// Rules:
// - VITE_AI_PROVIDER set   -> use it ('mock' is banner-labelled in the UI).
// - Unset in development   -> 'mock' for convenience (banner-labelled).
// - Unset in production    -> 'unconfigured': analysis must fail loudly
//   rather than silently returning plausible mock compliance verdicts.
export type AiProvider = 'mock' | 'anthropic' | 'openai' | 'edge' | 'unconfigured';

const KNOWN: readonly string[] = ['mock', 'anthropic', 'openai', 'edge'];

export function resolveAiProvider(
  raw: string | undefined,
  isProduction: boolean
): AiProvider {
  const value = raw?.trim().toLowerCase();
  if (value && KNOWN.includes(value)) return value as AiProvider;
  if (value) return 'unconfigured';
  return isProduction ? 'unconfigured' : 'mock';
}

export const AI_PROVIDER: AiProvider = resolveAiProvider(
  import.meta.env.VITE_AI_PROVIDER,
  import.meta.env.PROD
);
