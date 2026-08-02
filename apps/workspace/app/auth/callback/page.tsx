import { redirect } from 'next/navigation';

export default function AuthCallbackFallback() {
  redirect('/login');
}
