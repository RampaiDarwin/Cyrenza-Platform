import { redirect } from 'next/navigation';

// Redirect /workspace to root - workspace now lives at /
export default function WorkspacePage() {
  redirect('/');
}
