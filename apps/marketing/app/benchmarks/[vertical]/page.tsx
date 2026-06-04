/* eslint-disable react-refresh/only-export-components */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BenchmarksView, {
  type PublicBenchmarkPayload,
  type PublicVertical,
} from '@/views/benchmarks/BenchmarksView';

export const dynamic = 'force-static';
export const revalidate = 1800;

const VERTICAL_WHITELIST: readonly PublicVertical[] = [
  'finance',
  'legal',
  'insurance',
  'commercial_real_estate',
  'residential_real_estate',
  'consulting',
  'marketing',
  'business',
] as const;

const VERTICAL_COPY: Record<
  PublicVertical,
  { title: string; tagline: string; description: string }
> = {
  finance: {
    title: 'Finance benchmarks',
    tagline: 'Beat the frontier on the regulated work finance teams actually do.',
    description:
      'Head-to-head performance on DCF modeling, 10-K synthesis, credit memos, and portfolio attribution versus Claude and GPT-5.',
  },
  legal: {
    title: 'Legal benchmarks',
    tagline: 'Cite-checked, KeyCited, and audit-ready — measured against Claude and GPT-5.',
    description:
      'Head-to-head performance on contract drafting, motion practice, regulatory memos, and diligence summaries versus Claude and GPT-5.',
  },
  insurance: {
    title: 'Insurance benchmarks',
    tagline: 'Coverage opinions, loss runs, and underwriting memos held to a defensible bar.',
    description:
      'Head-to-head performance on P&C claim analysis, life and health underwriting, reinsurance treaties, and bad-faith risk memos versus Claude and GPT-5.',
  },
  commercial_real_estate: {
    title: 'Commercial real estate benchmarks',
    tagline: 'Argus-grade underwriting — measured against Claude and GPT-5.',
    description:
      'Head-to-head performance on OM synthesis, rent-roll audit, tenant credit analysis, and valuation versus Claude and GPT-5.',
  },
  residential_real_estate: {
    title: 'Residential real estate benchmarks',
    tagline: 'CMAs, buyer due-diligence, and listing decks that close in days, not weeks.',
    description:
      'Head-to-head performance on comparative market analysis, offer-letter redlines, inspection negotiation, and listing optimization versus Claude and GPT-5.',
  },
  consulting: {
    title: 'Consulting benchmarks',
    tagline: 'MBB-grade slides and synthesis from raw expert calls and client briefs.',
    description:
      'Head-to-head performance on case-team briefs, expert-network synthesis, pricing strategy, and value-creation plans versus Claude and GPT-5.',
  },
  marketing: {
    title: 'Marketing benchmarks',
    tagline: 'Brand-safe creative, channel-mix analysis, and campaign briefs that ship.',
    description:
      'Head-to-head performance on brand strategy, campaign briefs, creative-strategy memos, and channel-mix analysis versus Claude and GPT-5.',
  },
  business: {
    title: 'Business operations benchmarks',
    tagline: 'HR investigations, policy redlines, and operating-model work measured for defensibility.',
    description:
      'Head-to-head performance on HR investigation memos, policy redlines, process improvement, and compliance check work versus Claude and GPT-5.',
  },
};

function isPublicVertical(v: string): v is PublicVertical {
  return (VERTICAL_WHITELIST as readonly string[]).includes(v);
}

function getApiBase(): string {
  return (
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.API_BASE_URL ||
    'https://api.cyrenza.com'
  );
}

async function fetchBenchmarks(
  vertical: PublicVertical,
): Promise<PublicBenchmarkPayload | null> {
  const url = `${getApiBase()}/api/v1/public/benchmarks/${vertical}`;
  try {
    const res = await fetch(url, {
      // Naked request: no Authorization, no Cookie, no custom headers that
      // could encode user identity. This response is CDN-cached on a public
      // route — any leaked auth would be a CVE-class bug.
      headers: { Accept: 'application/json' },
      cache: 'force-cache',
      next: { revalidate: 1800 },
    });
    if (!res.ok) return null;
    return (await res.json()) as PublicBenchmarkPayload;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ vertical: string }>;
}): Promise<Metadata> {
  const { vertical } = await params;
  if (!isPublicVertical(vertical)) {
    return { title: 'Benchmarks' };
  }
  const copy = VERTICAL_COPY[vertical];
  return {
    title: copy.title,
    description: copy.description,
    openGraph: {
      title: copy.title,
      description: copy.description,
      type: 'website',
    },
  };
}

export function generateStaticParams() {
  return VERTICAL_WHITELIST.map((vertical) => ({ vertical }));
}

export default async function BenchmarksVerticalPage({
  params,
}: {
  params: Promise<{ vertical: string }>;
}) {
  const { vertical } = await params;
  if (!isPublicVertical(vertical)) {
    notFound();
  }
  const payload = await fetchBenchmarks(vertical);
  const copy = VERTICAL_COPY[vertical];

  return (
    <BenchmarksView
      vertical={vertical}
      title={copy.title}
      tagline={copy.tagline}
      description={copy.description}
      payload={payload}
    />
  );
}
