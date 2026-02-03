import { redirect } from 'next/navigation';

// Root page redirects to workspace
export default function Home() {
  redirect('/workspace');
}
