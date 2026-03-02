'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/store/adminAuth';
import AdminLayout from '@/components/AdminLayout';
import Settings from '@/views/Settings';

export default function SettingsPage() {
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
      <Settings />
    </AdminLayout>
  );
}
