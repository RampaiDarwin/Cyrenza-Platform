import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { OfficeRuntime } from '@/components/native/OfficeRuntime';

export const dynamic = 'force-dynamic';

export default async function NativeLayout({ children }: { children: React.ReactNode }) {
  if (process.env.OFFICE_ADDIN_ENABLED !== 'true') notFound();
  const nonce = (await headers()).get('x-nonce') || undefined;
  return <OfficeRuntime nonce={nonce}>{children}</OfficeRuntime>;
}
