'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/store/adminAuth';
import AdminLayout from '@/components/AdminLayout';
import TenantManagement from '@/views/TenantManagement';

export default function TenantsPage() {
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
      <TenantManagement />
    </AdminLayout>
  );
}
