"use client";

import React, { useState } from 'react';
import { PolicyLayout } from '@/components/layout/PolicyLayout';

export const CookieSettings: React.FC = () => {
  const [essentialCookies] = useState(true); // Always enabled
  const [functionalCookies, setFunctionalCookies] = useState(true);
  const [analyticsCookies, setAnalyticsCookies] = useState(true);
  const [marketingCookies, setMarketingCookies] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSaveSettings = () => {
    const settings = {
      essential: essentialCookies,
      functional: functionalCookies,
      analytics: analyticsCookies,
      marketing: marketingCookies,
    };
    
    localStorage.setItem('cyrenza-cookie-preferences', JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleAcceptAll = () => {
    setFunctionalCookies(true);
    setAnalyticsCookies(true);
    setMarketingCookies(true);
    handleSaveSettings();
  };

  const handleRejectAll = () => {
    setFunctionalCookies(false);
    setAnalyticsCookies(false);
    setMarketingCookies(false);
    handleSaveSettings();
  };

  return (
    <PolicyLayout title="Cookie Settings" lastUpdated="September 19, 2025">
      <section>
        <h2 className="heading-secondary text-primary-content mb-4">Manage Your Cookie Preferences</h2>
        <p className="text-body-medium text-secondary-content mb-8">
          Control how Cyrenza uses cookies. You can adjust these settings at any time.
        </p>
      </section>

      <section>
        <div className="space-y-5">
          {/* Essential Cookies */}
          <div className="bg-gray-50 p-5 border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="heading-tertiary text-primary-content">Essential</h3>
              <span className="text-caption text-secondary-content">Required</span>
            </div>
            <p className="text-body-small text-secondary-content">
              Required for basic functionality including authentication and security.
            </p>
          </div>

          {/* Functional Cookies */}
          <div className="bg-white p-5 border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="heading-tertiary text-primary-content">Functional</h3>
              <button
                onClick={() => setFunctionalCookies(!functionalCookies)}
                className={`relative inline-flex h-5 w-9 min-h-0 items-center rounded-full transition-colors ${
                  functionalCookies ? 'bg-black' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full bg-white transform transition-transform ${
                    functionalCookies ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
            <p className="text-body-small text-secondary-content">
              Enhanced features like workspace preferences and advanced settings.
            </p>
          </div>

          {/* Analytics Cookies */}
          <div className="bg-white p-5 border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="heading-tertiary text-primary-content">Analytics</h3>
              <button
                onClick={() => setAnalyticsCookies(!analyticsCookies)}
                className={`relative inline-flex h-5 w-9 min-h-0 items-center rounded-full transition-colors ${
                  analyticsCookies ? 'bg-black' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full bg-white transform transition-transform ${
                    analyticsCookies ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
            <p className="text-body-small text-secondary-content">
              Helps us understand usage patterns to improve the platform.
            </p>
          </div>

          {/* Marketing Cookies */}
          <div className="bg-white p-5 border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="heading-tertiary text-primary-content">Marketing</h3>
              <button
                onClick={() => setMarketingCookies(!marketingCookies)}
                className={`relative inline-flex h-5 w-9 min-h-0 items-center rounded-full transition-colors ${
                  marketingCookies ? 'bg-black' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full bg-white transform transition-transform ${
                    marketingCookies ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
            <p className="text-body-small text-secondary-content">
              Personalized content and recommendations.
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <button
            onClick={handleSaveSettings}
            className="inline-flex items-center justify-center px-6 py-2.5 bg-black text-white text-button hover:opacity-80 transition-opacity"
          >
            {saved ? 'Saved!' : 'Save Preferences'}
          </button>
          <button
            onClick={handleAcceptAll}
            className="inline-flex items-center justify-center px-6 py-2.5 border border-gray-200 text-primary-content text-button hover:bg-gray-50 transition-colors"
          >
            Accept All
          </button>
          <button
            onClick={handleRejectAll}
            className="inline-flex items-center justify-center px-6 py-2.5 border border-gray-200 text-primary-content text-button hover:bg-gray-50 transition-colors"
          >
            Reject Optional
          </button>
        </div>

        <div className="bg-gray-50 p-5 border border-gray-100">
          <p className="text-body-small text-secondary-content">
            <span className="text-emphasis">Need Help?</span> Contact privacy@cyrenza.com
          </p>
        </div>
      </section>
    </PolicyLayout>
  );
};
