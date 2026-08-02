"use client";

import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';
import { SEO } from '@/components/SEO';
import { getPageSEO } from '@/config/seoConfig';

interface TalkToSalesFormData {
  firstName: string;
  lastName: string;
  workEmail: string;
  role: string;
  companyName: string;
  companySize: string;
  industry: string;
  companyCountry: string;
  message: string;
}

const companySizeOptions = [
  { value: '', label: 'Select company size' },
  { value: '1-10', label: '1 - 10' },
  { value: '11-50', label: '11 - 50' },
  { value: '51-200', label: '51 - 200' },
  { value: '201-500', label: '201 - 500' },
  { value: '501-1000', label: '501 - 1,000' },
  { value: '1000-plus', label: '1,000+' }
];

const industryOptions = [
  { value: '', label: 'Select your industry' },
  { value: 'business', label: 'Business' },
  { value: 'consulting', label: 'Consulting' },
  { value: 'finance', label: 'Finance' },
  { value: 'insurance', label: 'Insurance' },
  { value: 'residential-real-estate', label: 'Residential Real Estate' },
  { value: 'commercial-real-estate', label: 'Commercial Real Estate' },
  { value: 'legal', label: 'Legal' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'other', label: 'Other' }
];

const countryOptions = [
  { value: '', label: 'Select country' },
  { value: 'AF', label: 'Afghanistan' },
  { value: 'AL', label: 'Albania' },
  { value: 'DZ', label: 'Algeria' },
  { value: 'AR', label: 'Argentina' },
  { value: 'AU', label: 'Australia' },
  { value: 'AT', label: 'Austria' },
  { value: 'BH', label: 'Bahrain' },
  { value: 'BD', label: 'Bangladesh' },
  { value: 'BE', label: 'Belgium' },
  { value: 'BR', label: 'Brazil' },
  { value: 'BW', label: 'Botswana' },
  { value: 'CA', label: 'Canada' },
  { value: 'CL', label: 'Chile' },
  { value: 'CN', label: 'China' },
  { value: 'CO', label: 'Colombia' },
  { value: 'CR', label: 'Costa Rica' },
  { value: 'HR', label: 'Croatia' },
  { value: 'CZ', label: 'Czech Republic' },
  { value: 'DK', label: 'Denmark' },
  { value: 'EG', label: 'Egypt' },
  { value: 'EE', label: 'Estonia' },
  { value: 'ET', label: 'Ethiopia' },
  { value: 'FI', label: 'Finland' },
  { value: 'FR', label: 'France' },
  { value: 'DE', label: 'Germany' },
  { value: 'GH', label: 'Ghana' },
  { value: 'GR', label: 'Greece' },
  { value: 'HK', label: 'Hong Kong' },
  { value: 'HU', label: 'Hungary' },
  { value: 'IS', label: 'Iceland' },
  { value: 'IN', label: 'India' },
  { value: 'ID', label: 'Indonesia' },
  { value: 'IE', label: 'Ireland' },
  { value: 'IL', label: 'Israel' },
  { value: 'IT', label: 'Italy' },
  { value: 'JP', label: 'Japan' },
  { value: 'JO', label: 'Jordan' },
  { value: 'KE', label: 'Kenya' },
  { value: 'KW', label: 'Kuwait' },
  { value: 'LV', label: 'Latvia' },
  { value: 'LB', label: 'Lebanon' },
  { value: 'LT', label: 'Lithuania' },
  { value: 'LU', label: 'Luxembourg' },
  { value: 'MY', label: 'Malaysia' },
  { value: 'MX', label: 'Mexico' },
  { value: 'MA', label: 'Morocco' },
  { value: 'MZ', label: 'Mozambique' },
  { value: 'NL', label: 'Netherlands' },
  { value: 'NZ', label: 'New Zealand' },
  { value: 'NG', label: 'Nigeria' },
  { value: 'NO', label: 'Norway' },
  { value: 'OM', label: 'Oman' },
  { value: 'PK', label: 'Pakistan' },
  { value: 'PA', label: 'Panama' },
  { value: 'PE', label: 'Peru' },
  { value: 'PH', label: 'Philippines' },
  { value: 'PL', label: 'Poland' },
  { value: 'PT', label: 'Portugal' },
  { value: 'QA', label: 'Qatar' },
  { value: 'RO', label: 'Romania' },
  { value: 'RW', label: 'Rwanda' },
  { value: 'SA', label: 'Saudi Arabia' },
  { value: 'SN', label: 'Senegal' },
  { value: 'RS', label: 'Serbia' },
  { value: 'SG', label: 'Singapore' },
  { value: 'SK', label: 'Slovakia' },
  { value: 'SI', label: 'Slovenia' },
  { value: 'ZA', label: 'South Africa' },
  { value: 'KR', label: 'South Korea' },
  { value: 'ES', label: 'Spain' },
  { value: 'LK', label: 'Sri Lanka' },
  { value: 'SE', label: 'Sweden' },
  { value: 'CH', label: 'Switzerland' },
  { value: 'TW', label: 'Taiwan' },
  { value: 'TZ', label: 'Tanzania' },
  { value: 'TH', label: 'Thailand' },
  { value: 'TR', label: 'Turkey' },
  { value: 'UG', label: 'Uganda' },
  { value: 'UA', label: 'Ukraine' },
  { value: 'AE', label: 'United Arab Emirates' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'US', label: 'United States' },
  { value: 'UY', label: 'Uruguay' },
  { value: 'VN', label: 'Vietnam' },
  { value: 'ZM', label: 'Zambia' },
  { value: 'ZW', label: 'Zimbabwe' }
];

export const TalkToSales: React.FC = () => {
  const [formData, setFormData] = useState<TalkToSalesFormData>({
    firstName: '',
    lastName: '',
    workEmail: '',
    role: '',
    companyName: '',
    companySize: '',
    industry: '',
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
    // TODO: POST formData to the CRM (e.g. HubSpot Forms API) so the lead is
    // captured and darwin@ / kaelo@ / mail@cyrenza.com are notified.
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsSubmitting(false);
    setIsSuccess(true);
  };

  const contactSEO = getPageSEO('contact');

  if (isSuccess) {
    return (
      <div className="bg-white flex flex-col min-h-screen">
        <LandingHeader />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="max-w-md text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <div className="w-6 h-6 bg-black rounded-full flex items-center justify-center">
                <ArrowRight className="w-3 h-3 text-white" />
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-normal tracking-[-0.025em] text-black leading-tight mb-4">
              Thank you
            </h1>
            <p className="text-lg font-normal tracking-[-0.025em] text-gray-500 mb-8">
              We've received your information and our team will reach out within 24 hours to discuss your needs and schedule a personalized demo.
            </p>
            <Link 
              to="/"
              className="inline-flex items-center gap-2 text-sm font-normal tracking-[-0.025em] text-black hover:text-gray-500 transition-colors"
            >
              Return to Home
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-white flex flex-col min-h-screen">
      <SEO {...contactSEO} />
      <LandingHeader />

      <div className="flex-1 pt-8 md:pt-10 pb-16 md:pb-24 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-16 lg:gap-20">
            
            {/* Left side - Descriptive text */}
            <div className="flex-1 lg:max-w-lg flex flex-col justify-center">
              <h1 className="text-4xl md:text-5xl font-normal tracking-[-0.025em] text-black leading-tight">
                See the workforce<br />
                <span className="text-gray-400">do your work.</span>
              </h1>
              
              <p 
                className="mt-8 text-xl md:text-2xl font-normal tracking-[-0.025em] leading-snug"
                style={{ fontFamily: "var(--font-editorial)" }}
              >
                A Cyrenza demo is not a feature tour. We run it on data shaped like your firm&rsquo;s, in your industry, so you watch a specialist do the work your team actually does. The conversation starts here.
              </p>


            </div>

            {/* Right side - Form on gradient card */}
            <div className="flex-[1.4]">
              <div 
                className="relative overflow-hidden p-8 md:p-10"
                style={{
                  background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 30%, #3a3a3a 50%, #2d2d2d 70%, #1a1a1a 100%)',
                }}
              >
                {/* White form card on top of gradient */}
                <div className="bg-white p-8 md:p-12">
                  <form onSubmit={handleSubmit} className="space-y-5 font-sans">
                    {/* Name row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-normal tracking-[-0.025em] text-gray-400 mb-2">First Name *</label>
                        <input
                          type="text"
                          required
                          value={formData.firstName}
                          onChange={(e) => handleInputChange('firstName', e.target.value)}
                          className="w-full px-0 py-2 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:border-gray-400 text-sm font-normal tracking-[-0.025em] text-black placeholder-gray-300 rounded-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-normal tracking-[-0.025em] text-gray-400 mb-2">Last Name *</label>
                        <input
                          type="text"
                          required
                          value={formData.lastName}
                          onChange={(e) => handleInputChange('lastName', e.target.value)}
                          className="w-full px-0 py-2 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:border-gray-400 text-sm font-normal tracking-[-0.025em] text-black placeholder-gray-300 rounded-none"
                        />
                      </div>
                    </div>

                    {/* Work Email */}
                    <div>
                      <label className="block text-xs font-normal tracking-[-0.025em] text-gray-400 mb-2">Work Email *</label>
                      <input
                        type="email"
                        required
                        value={formData.workEmail}
                        onChange={(e) => handleInputChange('workEmail', e.target.value)}
                        className="w-full px-0 py-2 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:border-gray-400 text-sm font-normal tracking-[-0.025em] text-black placeholder-gray-300 rounded-none"
                      />
                    </div>

                    {/* Role and Industry row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-normal tracking-[-0.025em] text-gray-400 mb-2">Role *</label>
                        <input
                          type="text"
                          required
                          value={formData.role}
                          onChange={(e) => handleInputChange('role', e.target.value)}
                          className="w-full px-0 py-2 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:border-gray-400 text-sm font-normal tracking-[-0.025em] text-black placeholder-gray-300 rounded-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-normal tracking-[-0.025em] text-gray-400 mb-2">Industry *</label>
                        <select
                          required
                          value={formData.industry}
                          onChange={(e) => handleInputChange('industry', e.target.value)}
                          className="w-full px-0 py-2 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:border-gray-400 text-sm font-normal tracking-[-0.025em] text-black rounded-none appearance-none"
                        >
                          {industryOptions.map(option => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Company row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-normal tracking-[-0.025em] text-gray-400 mb-2">Company Name *</label>
                        <input
                          type="text"
                          required
                          value={formData.companyName}
                          onChange={(e) => handleInputChange('companyName', e.target.value)}
                          className="w-full px-0 py-2 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:border-gray-400 text-sm font-normal tracking-[-0.025em] text-black placeholder-gray-300 rounded-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-normal tracking-[-0.025em] text-gray-400 mb-2">Company Size *</label>
                        <select
                          required
                          value={formData.companySize}
                          onChange={(e) => handleInputChange('companySize', e.target.value)}
                          className="w-full px-0 py-2 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:border-gray-400 text-sm font-normal tracking-[-0.025em] text-black rounded-none appearance-none"
                        >
                          {companySizeOptions.map(option => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Company Location */}
                    <div>
                      <label className="block text-xs font-normal tracking-[-0.025em] text-gray-400 mb-2">Company Location *</label>
                      <select
                        required
                        value={formData.companyCountry}
                        onChange={(e) => handleInputChange('companyCountry', e.target.value)}
                        className="w-full px-0 py-2 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:border-gray-400 text-sm font-normal tracking-[-0.025em] text-black rounded-none appearance-none"
                      >
                        {countryOptions.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Message */}
                    <div>
                      <label className="block text-xs font-normal tracking-[-0.025em] text-gray-400 mb-2">How can Cyrenza help you? *</label>
                      <textarea
                        required
                        rows={3}
                        value={formData.message}
                        onChange={(e) => handleInputChange('message', e.target.value)}
                        className="w-full px-0 py-2 border-0 border-b border-gray-200 bg-transparent focus:outline-none focus:border-gray-400 text-sm font-normal tracking-[-0.025em] text-black placeholder-gray-300 rounded-none resize-none"
                      />
                    </div>

                    {/* Terms */}
                    <p className="text-xs font-normal tracking-[-0.025em] text-gray-400">
                      By submitting, you agree to our <Link to="/terms" className="underline hover:text-gray-600">Terms</Link> and <Link to="/privacy" className="underline hover:text-gray-600">Privacy Policy</Link>.
                    </p>

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-black text-white py-3 px-6 rounded-full text-sm font-normal tracking-[-0.025em] hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <span>Get in Touch</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};
