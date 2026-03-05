'use client';

import { SectionShell } from '@/components/ui/SectionShell';
import { SlidersHorizontal } from 'lucide-react';

export function SettingsSection() {
  return (
    <SectionShell title="Settings" subtitle="Admin configuration">
      <div className="border border-border p-8 flex flex-col items-center justify-center text-center">
        <div className="p-3 rounded-lg bg-muted/60 mb-4">
          <SlidersHorizontal className="w-5 h-5 text-muted-foreground" />
        </div>
        <p className="text-sm tracking-tighter text-foreground font-medium">
          Settings
        </p>
        <p className="text-xs tracking-tighter text-muted-foreground mt-1 max-w-xs">
          Configuration options will be available here. API key management, notification preferences, and admin user management.
        </p>
      </div>
    </SectionShell>
  );
}
