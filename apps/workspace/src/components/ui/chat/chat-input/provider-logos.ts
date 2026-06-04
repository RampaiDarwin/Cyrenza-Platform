/** Resolved logo asset(s) for an LLM provider. */
export interface ProviderLogo {
  logo: string;
  logoDark?: string;
  invertInDark: boolean;
}

/** Provider name → logo asset mapping for the model selector. */
export const getProviderLogo = (provider: string): ProviderLogo => {
  const providerLower = provider.toLowerCase();
  switch (providerLower) {
    case 'anthropic':
      return { logo: '/Logos/claude-ai-icon.svg', invertInDark: false };
    case 'google':
      return { logo: '/Logos/gemini.svg', invertInDark: false };
    case 'openai':
      return { logo: '/Logos/OpenAI_light.svg', invertInDark: true };
    case 'grok':
    case 'xai':
      return { logo: '/Logos/Grok_light.svg', logoDark: '/Logos/grok-dark.svg', invertInDark: false };
    case 'mistral':
      return { logo: '/Logos/mistral.svg', invertInDark: false };
    case 'cohere':
      return { logo: '/Logos/cohere.svg', invertInDark: false };
    default:
      return { logo: '', invertInDark: false };
  }
};

/** A model entry as rendered by the selector (Auto + API models). */
export interface ModelOption {
  id: string;
  name: string;
  provider: string;
  logo: string;
  logoDark?: string;
  description: string;
  logoClass: string;
  invertInDark: boolean;
}
