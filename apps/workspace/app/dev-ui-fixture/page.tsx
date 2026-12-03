import { notFound } from 'next/navigation';
import { ControlledResultFixture } from './result-fixture';
import { ControlledSettingsFixture } from './settings-fixture';

/** Local presentation fixture. It never mounts the authenticated workspace. */
export default async function DevelopmentUiFixture({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (process.env.NODE_ENV !== 'development') notFound();
  const parameters = await searchParams;
  if (parameters.surface === 'settings') return <ControlledSettingsFixture role={String(parameters.role || 'member')} section={String(parameters.section || 'access')} />;
  return <ControlledResultFixture />;
}
