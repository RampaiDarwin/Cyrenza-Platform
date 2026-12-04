// Google Analytics gtag.js TypeScript definitions
interface Window {
  gtag?: (
    command: 'config' | 'event' | 'set' | 'consent',
    targetId: string,
    config?: Record<string, unknown>
  ) => void;
  dataLayer?: unknown[];
}

declare function gtag(
  command: 'config',
  targetId: string,
  config?: {
    page_path?: string;
    page_title?: string;
    [key: string]: unknown;
  }
): void;

declare function gtag(
  command: 'event',
  eventName: string,
  eventParams?: {
    event_category?: string;
    event_label?: string;
    value?: number;
    [key: string]: unknown;
  }
): void;

declare function gtag(
  command: 'set',
  config: Record<string, unknown>
): void;

declare function gtag(
  command: 'consent',
  action: 'default' | 'update',
  config: {
    analytics_storage?: 'granted' | 'denied';
    ad_storage?: 'granted' | 'denied';
    functionality_storage?: 'granted' | 'denied';
    personalization_storage?: 'granted' | 'denied';
    security_storage?: 'granted' | 'denied';
  }
): void;
