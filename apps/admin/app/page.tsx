'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/store/adminAuth';
import AdminLayout from '@/components/AdminLayout';
import Overview from '@/views/Overview';

export default function HomePage() {
  const { isAuthenticated } = useAdminAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  return (
    <AdminLayout>
      <Overview />
    </AdminLayout>
  );
}
