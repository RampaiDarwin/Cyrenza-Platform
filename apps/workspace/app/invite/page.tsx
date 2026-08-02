import { redirect } from 'next/navigation';

export default async function LegacyInvitePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const values = await searchParams;
  const parameters = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (typeof value === 'string') parameters.set(key, value);
  }
  const query = parameters.toString();
  redirect(query ? `/login?${query}` : '/login');
}
