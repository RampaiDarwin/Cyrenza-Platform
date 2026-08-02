"use client";

import React from 'react';
import { Link, useLocation } from '@/lib/navigation';

interface NavItem {
  title: string;
  href: string;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

const legalSections: NavSection[] = [
  {
    label: 'Agreements',
    items: [
      { title: 'Platform Agreement', href: '/legal/platform-agreement' },
      { title: 'Acceptable Use Policy', href: '/legal/acceptable-use-policy' },
      { title: 'Support & Service Level Terms', href: '/legal/support-and-service-level-terms' },
    ],
  },
  {
    label: 'Security & Data Protection',
    items: [
      { title: 'Security Addendum', href: '/legal/security-addendum' },
      { title: 'Data Processing Addendum', href: '/legal/data-processing-addendum' },
      { title: 'Data Transfers Addendum', href: '/legal/data-transfers-addendum' },
    ],
  },
  {
    label: 'Privacy',
    items: [
      { title: 'Privacy Policy', href: '/legal/privacy' },
      { title: 'Cookie Policy', href: '/legal/cookies' },
    ],
  },
  {
    label: 'AI & Transparency',
    items: [
      { title: 'AI Policy', href: '/legal/ai-policy' },
      { title: 'Subprocessor List', href: '/legal/subprocessors' },
      { title: 'Law Enforcement Requests', href: '/legal/law-enforcement-requests' },
    ],
  },
];

export function LegalNav() {
  const { pathname } = useLocation();

  return (
    <aside className="hidden lg:block w-56 flex-shrink-0">
      <div className="sticky top-32">
        <nav className="space-y-6">
          {legalSections.map((section) => (
            <div key={section.label}>
              <p className="text-xl font-medium tracking-[-0.025em] text-black mb-3">
                {section.label}
              </p>
              <div className="space-y-2">
                {section.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      className={`block text-lg font-normal tracking-[-0.025em] leading-snug transition-colors ${
                        isActive
                          ? 'text-black font-medium underline underline-offset-4'
                          : 'text-black hover:text-black/60'
                      }`}
                    >
                      {item.title}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}
