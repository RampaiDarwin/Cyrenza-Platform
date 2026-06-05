"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { CTASection } from '@/components/landing/CTASection';
import { LegalNav } from '@/components/legal/LegalNav';

export const CookiePolicy: React.FC = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="flex items-start pt-40">
        <div className="max-w-6xl mx-auto px-4 md:px-6 w-full">
          <div className="max-w-2xl">
            <Link to="/legal" className="text-sm font-normal tracking-[-0.07em] text-gray-400 hover:text-black transition-colors">Back to Legal</Link>
            <h1 className="text-5xl md:text-7xl font-normal tracking-[-0.07em] text-black leading-tight mt-6">
              Cookie Policy
            </h1>
            <p className="text-sm font-normal tracking-[-0.07em] text-gray-400 mt-6">
              Last updated: February 22, 2026
            </p>
          </div>
          <div className="border-t border-gray-100 mt-10"></div>
        </div>
      </div>

      <section className="w-full py-24 bg-white">
        <div className="px-4 md:px-6">
          <div className="max-w-6xl mx-auto flex gap-16">
            <div className="max-w-2xl flex-1 min-w-0">
              <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed mb-16">
                <p>This Cookie Policy explains how Cyrenza, Inc. (&ldquo;Cyrenza,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) uses cookies and similar technologies on our website at cyrenza.com (&ldquo;Website&rdquo;) and our Platform. This policy is part of our <Link to="/legal/privacy" className="underline underline-offset-4">Privacy Policy</Link>.</p>
              </div>

              <div className="space-y-16">
                {/* 1. Platform (API and Application) */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>1. Platform (API and Application)</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>1.1. The Cyrenza Platform API does not set cookies for tracking or analytics purposes.</p>
                    <p>1.2. The Platform uses bearer token (JWT) authentication &ndash; not cookie-based authentication.</p>
                    <p>1.3. SameSite cookies may be used for CSRF protection only. These are strictly necessary security cookies that do not track user behavior.</p>
                  </div>
                </div>

                {/* 2. Website Cookies */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>2. Website Cookies</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>Our marketing Website may use the following categories of cookies:</p>
                  </div>
                  <div className="space-y-8 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed mt-6">
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">2.1 Strictly Necessary Cookies</h3>
                      <p className="mb-3">These cookies are essential for the Website to function and cannot be disabled:</p>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Session management.</li>
                        <li>CSRF protection.</li>
                        <li>Load balancing.</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">2.2 Functional Cookies (Optional)</h3>
                      <p className="mb-3">These cookies enable enhanced functionality:</p>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Language and region preferences.</li>
                        <li>UI preferences (such as display settings).</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">2.3 Analytics Cookies (With Consent)</h3>
                      <p className="mb-3">These cookies help us understand Website traffic:</p>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Aggregated page view statistics.</li>
                        <li>Navigation patterns.</li>
                        <li>Feature usage on the Website.</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium tracking-[-0.07em] text-black mb-3">2.4 Marketing Cookies (With Consent)</h3>
                      <p className="mb-3">These cookies support marketing measurement:</p>
                      <ul className="list-disc list-inside space-y-2">
                        <li>Campaign tracking.</li>
                        <li>Conversion measurement.</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* 3. Cookie Consent */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>3. Cookie Consent</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>3.1. For visitors from jurisdictions requiring cookie consent (including the EU/EEA, UK, and Brazil), we display a cookie consent banner on first visit.</p>
                    <p>3.2. Strictly necessary cookies are set without consent, as permitted by law.</p>
                    <p>3.3. All non-essential cookies require your affirmative consent before being set.</p>
                    <p>3.4. You may withdraw consent at any time through our cookie settings.</p>
                  </div>
                </div>

                {/* 4. Similar Technologies */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>4. Similar Technologies</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>4.1. <span className="font-medium">Local Storage.</span> We may use browser local storage for client-side preferences. This is non-tracking.</p>
                    <p>4.2. <span className="font-medium">Server Logs.</span> Our servers record IP addresses and request metadata for security and operational purposes. This is not cookie-based.</p>
                  </div>
                </div>

                {/* 5. Third-Party Cookies */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>5. Third-Party Cookies</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>5.1. We do not allow third-party advertising cookies on our Platform.</p>
                    <p>5.2. Any third-party cookies on our Website are disclosed in the cookie consent mechanism.</p>
                  </div>
                </div>

                {/* 6. Managing Cookies */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>6. Managing Cookies</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>6.1. Most browsers allow you to control cookies through settings. You can typically:</p>
                    <ul className="list-disc list-inside space-y-2">
                      <li>View what cookies are set.</li>
                      <li>Delete individual or all cookies.</li>
                      <li>Block cookies from specific or all sites.</li>
                      <li>Block third-party cookies.</li>
                    </ul>
                    <p>6.2. Blocking strictly necessary cookies may impair Website functionality.</p>
                  </div>
                </div>

                {/* 7. Changes to This Policy */}
                <div>
                  <h2 className="text-2xl font-medium tracking-[-0.07em] text-black mb-6" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>7. Changes to This Policy</h2>
                  <div className="space-y-4 text-lg font-normal tracking-[-0.07em] text-black leading-relaxed">
                    <p>We may update this Cookie Policy from time to time. Changes will be posted on this page with an updated date.</p>
                  </div>
                </div>
              </div>
            </div>
            <LegalNav />
          </div>
        </div>
      </section>

      <CTASection 
        title="Built on trust. Ready to work."
        description="The policies you've just read aren't just compliance — they're how we build. Purpose-built AI Knowledge Workers for each industry vertical, with enterprise-grade security, privacy by design, and full transparency engineered in."
      />

      <Footer />
    </div>
  );
};
