"use client";

"use client";

import React, { useState } from 'react';
import { PolicyLayout } from '@/components/layout/PolicyLayout';

export const CookieSettings: React.FC = () => {
  const [essentialCookies] = useState(true); // Always enabled
  const [functionalCookies, setFunctionalCookies] = useState(true);
  const [analyticsCookies, setAnalyticsCookies] = useState(true);
  const [marketingCookies, setMarketingCookies] = useState(false);

  const handleSaveSettings = () => {
    // Here you would typically save the settings to localStorage or send to backend
    const settings = {
      essential: essentialCookies,
      functional: functionalCookies,
      analytics: analyticsCookies,
      marketing: marketingCookies,
    };
    
    localStorage.setItem('cyrenza-cookie-preferences', JSON.stringify(settings));
    
    // Show confirmation (you might want to use a toast notification)
    alert('Cookie preferences saved successfully!');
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
        <h2 className="heading-secondary text-black mb-3">Manage Your Cookie Preferences</h2>
        <p className="text-body-medium text-primary-content mb-4">
          Control how Cyrenza uses cookies and similar technologies to enhance your AI workforce platform experience. 
          You can adjust these settings at any time, though disabling certain cookies may impact platform functionality.
        </p>
      </section>

      <section>
        <div className="space-y-6">
          {/* Essential Cookies */}
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="heading-tertiary text-black">Essential Cookies</h3>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="essential"
                  checked={essentialCookies}
                  disabled={true}
                  className="w-4 h-4 text-gray-400 bg-gray-100 border-gray-300 rounded cursor-not-allowed"
                />
                <label htmlFor="essential" className="ml-2 text-body-small text-secondary-content">
                  Always Active
                </label>
              </div>
            </div>
            <p className="text-body-small text-primary-content mb-2">
              Required for basic platform functionality including authentication, security, and core Knowledge Worker operations.
            </p>
            <p className="text-caption text-secondary-content">
              These cookies cannot be disabled as they are essential for the platform to work properly.
            </p>
          </div>

          {/* Functional Cookies */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="heading-tertiary text-black">Functional Cookies</h3>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="functional"
                  checked={functionalCookies}
                  onChange={(e) => setFunctionalCookies(e.target.checked)}
                  className="w-4 h-4 text-black bg-white border-gray-300 rounded focus:ring-black focus:ring-2"
                />
                <label htmlFor="functional" className="ml-2 text-body-small text-secondary-content">
                  {functionalCookies ? 'Enabled' : 'Disabled'}
                </label>
              </div>
            </div>
            <p className="text-body-small text-primary-content mb-2">
              Enable enhanced features like personalized Knowledge Worker configurations, workspace preferences, and advanced settings.
            </p>
            <p className="text-caption text-secondary-content">
              Disabling these may limit your ability to customize your Knowledge Worker experience.
            </p>
          </div>

          {/* Analytics Cookies */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="heading-tertiary text-black">Analytics Cookies</h3>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="analytics"
                  checked={analyticsCookies}
                  onChange={(e) => setAnalyticsCookies(e.target.checked)}
                  className="w-4 h-4 text-black bg-white border-gray-300 rounded focus:ring-black focus:ring-2"
                />
                <label htmlFor="analytics" className="ml-2 text-body-small text-secondary-content">
                  {analyticsCookies ? 'Enabled' : 'Disabled'}
                </label>
              </div>
            </div>
            <p className="text-body-small text-primary-content mb-2">
              Help us understand platform usage patterns to improve Knowledge Worker performance and user experience.
            </p>
            <p className="text-caption text-secondary-content">
              This data is aggregated and anonymized to protect your privacy.
            </p>
          </div>

          {/* Marketing Cookies */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="heading-tertiary text-black">Marketing Cookies</h3>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="marketing"
                  checked={marketingCookies}
                  onChange={(e) => setMarketingCookies(e.target.checked)}
                  className="w-4 h-4 text-black bg-white border-gray-300 rounded focus:ring-black focus:ring-2"
                />
                <label htmlFor="marketing" className="ml-2 text-body-small text-secondary-content">
                  {marketingCookies ? 'Enabled' : 'Disabled'}
                </label>
              </div>
            </div>
            <p className="text-body-small text-primary-content mb-2">
              Enable personalized content and relevant AI workforce solution recommendations based on your usage.
            </p>
            <p className="text-caption text-secondary-content">
              Used for targeted advertising and measuring campaign effectiveness.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="heading-secondary text-black mb-3">Cookie Management Actions</h2>
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <button
            onClick={handleSaveSettings}
            className="inline-flex items-center justify-center px-6 py-2 bg-black text-white text-button rounded hover:bg-gray-800 transition-colors"
          >
            Save Preferences
          </button>
          <button
            onClick={handleAcceptAll}
            className="inline-flex items-center justify-center px-6 py-2 border border-gray-300 text-gray-700 text-button rounded hover:bg-gray-50 transition-colors"
          >
            Accept All
          </button>
          <button
            onClick={handleRejectAll}
            className="inline-flex items-center justify-center px-6 py-2 border border-gray-300 text-gray-700 text-button rounded hover:bg-gray-50 transition-colors"
          >
            Reject All Optional
          </button>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-body-small text-secondary-content mb-2">
            <span className="text-emphasis">Need Help?</span> If you have questions about our cookie practices or need assistance with these settings, please contact our privacy team.
          </p>
          <p className="text-body-small text-secondary-content">
            Email: privacy@cyrenza.com | Subject: Cookie Settings Support
          </p>
        </div>
      </section>
    </PolicyLayout>
  );
};
