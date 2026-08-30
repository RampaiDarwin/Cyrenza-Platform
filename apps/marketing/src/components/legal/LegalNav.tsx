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
    label: 'Legal',
    items: [
      { title: 'Website Terms of Use', href: '/legal/website-terms-of-use' },
      { title: 'Privacy Policy', href: '/legal/privacy-policy' },
      { title: 'Cookie Policy', href: '/legal/cookie-policy' },
      { title: 'Professional Authority and AI Policy', href: '/legal/professional-authority-and-ai-policy' },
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
