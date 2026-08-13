import { redirect } from 'next/navigation';
import { auth0 } from '@/lib/auth0';
import {
  CYRENZA_SESSION_USER_CLAIM,
  type CyrenzaSessionUser,
} from '@/lib/auth/session';
import { authLoginUrl } from '@/lib/auth/routing';
import type { ProductRoute } from '@/lib/product-routes';
import { AuthenticatedWorkspace } from './workspace-entry';

interface ProductWorkspacePageProps {
  route: ProductRoute;
  returnTo: string;
  dealId?: string;
  folderId?: string;
  recordId?: string;
  creatingDeal?: boolean;
}

export async function ProductWorkspacePage({
  route,
  returnTo,
  dealId,
  folderId,
  recordId,
  creatingDeal = false,
}: ProductWorkspacePageProps) {
  const session = await auth0.getSession();
  if (!session) {
    redirect(authLoginUrl(returnTo));
  }

  const sessionUser = session.user as typeof session.user & {
    [CYRENZA_SESSION_USER_CLAIM]?: CyrenzaSessionUser;
  };
  const cyrenzaUser = sessionUser[CYRENZA_SESSION_USER_CLAIM];
  if (!cyrenzaUser) {
    redirect('/auth/complete');
  }

  return (
    <AuthenticatedWorkspace
      user={cyrenzaUser}
      route={route}
      dealId={dealId}
      folderId={folderId}
      recordId={recordId}
      creatingDeal={creatingDeal}
    />
  );
}
