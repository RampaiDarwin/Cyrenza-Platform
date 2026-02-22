import { Metadata } from 'next';
import { Security } from '@/views/Security';

export const metadata: Metadata = {
  title: 'Security',
  description: 'Enterprise-grade security for the most sensitive professional work. Encryption, tenant isolation, access controls, and AI-specific protections built for regulated industries.',
};

export default function SecurityPage() {
  return <Security />;
}
