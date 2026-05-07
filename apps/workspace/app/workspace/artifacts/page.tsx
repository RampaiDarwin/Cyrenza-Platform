import { redirect } from 'next/navigation';

// /workspace/artifacts → /?route=workspace-artifacts
// The WorkspaceLayout reads `?route=...` on mount and switches the
// active view accordingly (see WorkspaceLayout.tsx popstate handler).
export default function WorkspaceArtifactsPage() {
  redirect('/?route=workspace-artifacts');
}
