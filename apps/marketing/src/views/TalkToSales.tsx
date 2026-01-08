"use client";

import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/lib/navigation';
import { PolicyLayout } from '@/components/layout/PolicyLayout';
import { SEO } from '@/components/SEO';
import { getPageSEO } from '@/config/seoConfig';

interface TalkToSalesFormData {
  firstName: string;
  lastName: string;
  workEmail: string;
  role: string;
  companyName: string;
  companySize: string;
  companyCountry: string;
  message: string;
}

const companySizeOptions = [
  { value: '', label: 'Select company size' },
  { value: 'under-1m', label: 'Under $1M' },
  { value: '1m-10m', label: '$1M - $10M' },
  { value: '10m-50m', label: '$10M - $50M' },
  { value: '50m-100m', label: '$50M - $100M' },
  { value: '100m-500m', label: '$100M - $500M' },
  { value: '500m-1b', label: '$500M - $1B' },
  { value: '1b-plus', label: '$1B+' }
];

export const TalkToSales: React.FC = () => {
  const [formData, setFormData] = useState<TalkToSalesFormData>({
    firstName: '',
    lastName: '',
    workEmail: '',
    role: '',
    companyName: '',
    companySize: '',
    companyCountry: '',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleInputChange = (field: keyof TalkToSalesFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsSubmitting(false);
    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <PolicyLayout title="Thank You!" lastUpdated="">
        <section>
          <div className="text-center py-8">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <ArrowRight className="w-3 h-3 text-white" />
              </div>
            </div>
            
            <h2 className="heading-secondary text-black mb-3">
              Thank You for Your Interest
            </h2>
            
            <p className="text-body-medium text-secondary-content mb-6">
              We've received your information and our sales team will reach out within 24 hours to discuss your business needs and schedule a personalized demo.
            </p>
            
            <Link 
              to="/"
              className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
            >
              Return to Home
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </PolicyLayout>
    );
  }

  const contactSEO = getPageSEO('contact');

  return (
    <PolicyLayout title="Get Started with Cyrenza">
      <SEO {...contactSEO} />
      <section>
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* First Name */}
          <div>
            <label className="block text-label text-secondary-content mb-2">
              First Name *
            </label>
            <input
              type="text"
              required
              value={formData.firstName}
              onChange={(e) => handleInputChange('firstName', e.target.value)}
              className="w-full px-3 py-3 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:ring-0 focus:border-gray-200 text-input rounded-none"
              style={{ color: '#000000', boxShadow: 'none' }}
              placeholder="John"
            />
          </div>

          {/* Last Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Last Name *
            </label>
            <input
              type="text"
              required
              value={formData.lastName}
              onChange={(e) => handleInputChange('lastName', e.target.value)}
              className="w-full px-3 py-3 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:ring-0 focus:border-gray-200 text-input rounded-none"
              style={{ color: '#000000', boxShadow: 'none' }}
              placeholder="Doe"
            />
          </div>

          {/* Work Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Work Email *
            </label>
            <input
              type="email"
              required
              value={formData.workEmail}
              onChange={(e) => handleInputChange('workEmail', e.target.value)}
              className="w-full px-3 py-3 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:ring-0 focus:border-gray-200 text-input rounded-none"
              style={{ color: '#000000', boxShadow: 'none' }}
              placeholder="john.doe@company.com"
            />
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Role *
            </label>
            <input
              type="text"
              required
              value={formData.role}
              onChange={(e) => handleInputChange('role', e.target.value)}
              className="w-full px-3 py-3 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:ring-0 focus:border-gray-200 text-input rounded-none"
              style={{ color: '#000000', boxShadow: 'none' }}
              placeholder="CEO, CTO, Operations Manager, etc."
            />
          </div>

          {/* Company Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Name *
            </label>
            <input
              type="text"
              required
              value={formData.companyName}
              onChange={(e) => handleInputChange('companyName', e.target.value)}
              className="w-full px-3 py-3 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:ring-0 focus:border-gray-200 text-input rounded-none"
              style={{ color: '#000000', boxShadow: 'none' }}
              placeholder="Your Company Inc."
            />
          </div>

          {/* Company Size */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Size (Annual Revenue) *
            </label>
            <select
              required
              value={formData.companySize}
              onChange={(e) => handleInputChange('companySize', e.target.value)}
              className="w-full px-3 py-3 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:ring-0 focus:border-gray-200 text-input rounded-none"
              style={{ color: '#000000', boxShadow: 'none' }}
            >
              {companySizeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Company Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Location *
            </label>
            <input
              type="text"
              required
              value={formData.companyCountry}
              onChange={(e) => handleInputChange('companyCountry', e.target.value)}
              className="w-full px-3 py-3 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:ring-0 focus:border-gray-200 text-input rounded-none"
              style={{ color: '#000000', boxShadow: 'none' }}
              placeholder="United States"
            />
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Please share a bit more about how Cyrenza can help you *
            </label>
            <textarea
              required
              rows={4}
              value={formData.message}
              onChange={(e) => handleInputChange('message', e.target.value)}
              className="w-full px-3 py-3 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:ring-0 focus:border-gray-200 text-sm rounded-none resize-none"
              style={{ color: '#000000', boxShadow: 'none' }}
              placeholder="Tell us about your business challenges, current processes you'd like to automate, or specific use cases you have in mind..."
            />
          </div>

          {/* Terms and Privacy Notice */}
          <div className="text-body-small text-secondary-content space-y-1">
            <p>
              By submitting this form, you agree to our <Link to="/terms" className="text-link hover:underline">Terms of Use</Link>.
            </p>
            <p>
              We process your data to respond to your contact request in accordance with our <Link to="/privacy" className="text-link hover:underline">Privacy Policy</Link>.
            </p>
          </div>

          {/* Submit Button */}
          <div className="pt-6">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-black dark:bg-white text-white dark:text-black py-3 px-6 font-medium hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 text-body-medium"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white dark:border-black border-t-transparent rounded-full animate-spin"></div>
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <span>Submit Sales Inquiry</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </PolicyLayout>
  );
};
