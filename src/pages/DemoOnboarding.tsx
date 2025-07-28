import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Building2, User, Users, DollarSign, Globe, MessageSquare, CheckCircle, ChevronDown } from 'lucide-react';
import CyrenzaLogo from '@/assets/cyrenza-logo.svg';

interface FormData {
  firstName: string;
  lastName: string;
  workEmail: string;
  role: string;
  companyName: string;
  employeeCount: string;
  annualRevenue: string;
  companyCountry: string;
  helpMessage: string;
}

const employeeCountOptions = [
  { value: '', label: 'Select company size' },
  { value: '1-10', label: '1-10 employees' },
  { value: '11-50', label: '11-50 employees' },
  { value: '51-200', label: '51-200 employees' },
  { value: '201-500', label: '201-500 employees' },
  { value: '501-1000', label: '501-1,000 employees' },
  { value: '1001-5000', label: '1,001-5,000 employees' },
  { value: '5000+', label: '5,000+ employees' },
];

const revenueOptions = [
  { value: '', label: 'Select annual revenue' },
  { value: 'startup', label: 'Startup/Pre-revenue' },
  { value: '0-1m', label: 'Under $1M' },
  { value: '1-10m', label: '$1M - $10M' },
  { value: '10-50m', label: '$10M - $50M' },
  { value: '50-100m', label: '$50M - $100M' },
  { value: '100-500m', label: '$100M - $500M' },
  { value: '500m-1b', label: '$500M - $1B' },
  { value: '1b+', label: '$1B+' },
];

const countries = [
  'United States', 'Canada', 'United Kingdom', 'Germany', 'France', 'Australia',
  'Netherlands', 'Switzerland', 'Sweden', 'Denmark', 'Norway', 'Finland',
  'Japan', 'Singapore', 'South Korea', 'Israel', 'United Arab Emirates',
  'Brazil', 'Mexico', 'Argentina', 'India', 'Other'
];

export const DemoOnboarding: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    workEmail: '',
    role: '',
    companyName: '',
    employeeCount: '',
    annualRevenue: '',
    companyCountry: '',
    helpMessage: '',
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [isEmployeeCountDropdownOpen, setIsEmployeeCountDropdownOpen] = useState(false);
  const [isRevenueDropdownOpen, setIsRevenueDropdownOpen] = useState(false);
  const countryDropdownRef = useRef<HTMLDivElement>(null);
  const employeeCountDropdownRef = useRef<HTMLDivElement>(null);
  const revenueDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target as Node)) {
        setIsCountryDropdownOpen(false);
      }
      if (employeeCountDropdownRef.current && !employeeCountDropdownRef.current.contains(event.target as Node)) {
        setIsEmployeeCountDropdownOpen(false);
      }
      if (revenueDropdownRef.current && !revenueDropdownRef.current.contains(event.target as Node)) {
        setIsRevenueDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  const isFormValid = () => {
    return formData.firstName.trim() &&
           formData.lastName.trim() &&
           formData.workEmail.trim() &&
           formData.role.trim() &&
           formData.companyName.trim() &&
           formData.employeeCount &&
           formData.annualRevenue &&
           formData.companyCountry &&
           formData.helpMessage.trim();
  };

  if (isSubmitted) {
    return (
      <div className="w-full min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full py-20 lg:py-40">
          <div className="container mx-auto">
            <div className="flex flex-col text-center bg-muted rounded-md p-8 lg:p-14 gap-8 items-center max-w-2xl mx-auto">
              <div className="flex justify-center mb-4">
                <img src={CyrenzaLogo} alt="Cyrenza" className="h-12 w-12" />
              </div>
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-primary" />
              </div>
              <div className="flex flex-col gap-4">
                <h1 className="text-3xl md:text-5xl tracking-tighter font-regular text-foreground">
                  Thank You!
                </h1>
                <p className="text-lg leading-relaxed tracking-tight text-muted-foreground max-w-xl">
                  We've received your demo request. Our team will contact you within 24 hours to schedule your personalized Cyrenza demonstration.
                </p>
              </div>
              <Link
                to="/"
                className="inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground font-medium rounded-lg hover:opacity-90 transition-colors tracking-tight"
              >
                Return to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img src={CyrenzaLogo} alt="Cyrenza" className="h-8 w-8" />
              <span className="text-xl font-semibold text-foreground tracking-tight">Cyrenza</span>
            </div>
            <Link
              to="/"
              className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm font-medium">Back to Home</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-full py-20 lg:py-40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 lg:mb-20">
            <div className="flex justify-center mb-8">
              <img src={CyrenzaLogo} alt="Cyrenza" className="h-16 w-16" />
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl max-w-4xl mx-auto tracking-tighter font-regular text-foreground mb-6">
              Schedule Your Personalized Demo
            </h1>
            <p className="text-lg md:text-xl leading-relaxed tracking-tight text-muted-foreground max-w-3xl mx-auto">
              Discover how Cyrenza's AI-powered platform can transform your business operations. 
              Let's schedule a demo tailored to your specific needs.
            </p>
          </div>

          <div className="bg-card rounded-md p-8 lg:p-14 shadow-sm border border-border max-w-4xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-12">
              {/* Personal Information */}
              <div>
                <h2 className="text-2xl md:text-3xl tracking-tighter font-regular text-foreground mb-8 flex items-center">
                  <User className="w-6 h-6 mr-3 text-primary" />
                  Personal Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-medium text-foreground mb-3">
                      First Name *
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all text-foreground placeholder:text-muted-foreground"
                      placeholder="Enter your first name"
                    />
                  </div>
                  <div>
                    <label htmlFor="lastName" className="block text-sm font-medium text-foreground mb-3">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all text-foreground placeholder:text-muted-foreground"
                      placeholder="Enter your last name"
                    />
                  </div>
                  <div>
                    <label htmlFor="workEmail" className="block text-sm font-medium text-foreground mb-3">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      id="workEmail"
                      name="workEmail"
                      value={formData.workEmail}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all text-foreground placeholder:text-muted-foreground"
                      placeholder="you@company.com"
                    />
                  </div>
                  <div>
                    <label htmlFor="role" className="block text-sm font-medium text-foreground mb-3">
                      Role *
                    </label>
                    <input
                      type="text"
                      id="role"
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all text-foreground placeholder:text-muted-foreground"
                      placeholder="e.g., CEO, CTO, Operations Manager"
                    />
                  </div>
                </div>
              </div>

              {/* Company Information */}
              <div>
                <h2 className="text-2xl md:text-3xl tracking-tighter font-regular text-foreground mb-8 flex items-center">
                  <Building2 className="w-6 h-6 mr-3 text-primary" />
                  Company Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label htmlFor="companyName" className="block text-sm font-medium text-foreground mb-3">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      id="companyName"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all text-foreground placeholder:text-muted-foreground"
                      placeholder="Enter your company name"
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium text-foreground mb-3">
                      <Users className="w-4 h-4 mr-2" />
                      Company Size (Employees) *
                    </label>
                    <div className="relative" ref={employeeCountDropdownRef}>
                      <button
                        type="button"
                        onClick={() => setIsEmployeeCountDropdownOpen(!isEmployeeCountDropdownOpen)}
                        className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all text-foreground text-left flex items-center justify-between"
                      >
                        <span className={formData.employeeCount ? 'text-foreground' : 'text-muted-foreground'}>
                          {employeeCountOptions.find(option => option.value === formData.employeeCount)?.label || 'Select company size'}
                        </span>
                        <ChevronDown className={`w-4 h-4 transition-transform ${isEmployeeCountDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>
                      
                      {isEmployeeCountDropdownOpen && (
                        <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                          <div className="p-2 space-y-1">
                            {employeeCountOptions.slice(1).map(option => (
                              <button
                                key={option.value}
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, employeeCount: option.value }));
                                  setIsEmployeeCountDropdownOpen(false);
                                }}
                                className={`w-full px-3 py-2 text-left rounded-md text-sm transition-colors ${
                                  formData.employeeCount === option.value
                                    ? 'bg-primary/10 text-primary font-medium'
                                    : 'text-foreground hover:bg-muted'
                                }`}
                              >
                                {option.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="flex items-center text-sm font-medium text-foreground mb-3">
                      <DollarSign className="w-4 h-4 mr-2" />
                      Annual Revenue *
                    </label>
                    <div className="relative" ref={revenueDropdownRef}>
                      <button
                        type="button"
                        onClick={() => setIsRevenueDropdownOpen(!isRevenueDropdownOpen)}
                        className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all text-foreground text-left flex items-center justify-between"
                      >
                        <span className={formData.annualRevenue ? 'text-foreground' : 'text-muted-foreground'}>
                          {revenueOptions.find(option => option.value === formData.annualRevenue)?.label || 'Select annual revenue'}
                        </span>
                        <ChevronDown className={`w-4 h-4 transition-transform ${isRevenueDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>
                      
                      {isRevenueDropdownOpen && (
                        <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                          <div className="p-2 space-y-1">
                            {revenueOptions.slice(1).map(option => (
                              <button
                                key={option.value}
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, annualRevenue: option.value }));
                                  setIsRevenueDropdownOpen(false);
                                }}
                                className={`w-full px-3 py-2 text-left rounded-md text-sm transition-colors ${
                                  formData.annualRevenue === option.value
                                    ? 'bg-primary/10 text-primary font-medium'
                                    : 'text-foreground hover:bg-muted'
                                }`}
                              >
                                {option.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="flex items-center text-sm font-medium text-foreground mb-3">
                      <Globe className="w-4 h-4 mr-2" />
                      Company HQ Country *
                    </label>
                    <div className="relative" ref={countryDropdownRef}>
                      <button
                        type="button"
                        onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                        className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all text-foreground text-left flex items-center justify-between"
                      >
                        <span className={formData.companyCountry ? 'text-foreground' : 'text-muted-foreground'}>
                          {formData.companyCountry || 'Select your country'}
                        </span>
                        <ChevronDown className={`w-4 h-4 transition-transform ${isCountryDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>
                      
                      {isCountryDropdownOpen && (
                        <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                          <div className="p-2 space-y-1">
                            {countries.map(country => (
                              <button
                                key={country}
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, companyCountry: country }));
                                  setIsCountryDropdownOpen(false);
                                }}
                                className={`w-full px-3 py-2 text-left rounded-md text-sm transition-colors ${
                                  formData.companyCountry === country
                                    ? 'bg-primary/10 text-primary font-medium'
                                    : 'text-foreground hover:bg-muted'
                                }`}
                              >
                                {country}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div>
                <h2 className="text-2xl md:text-3xl tracking-tighter font-regular text-foreground mb-8 flex items-center">
                  <MessageSquare className="w-6 h-6 mr-3 text-primary" />
                  How Can We Help?
                </h2>
                <div>
                  <label htmlFor="helpMessage" className="block text-sm font-medium text-foreground mb-3">
                    Please share a bit more about how Cyrenza can help you *
                  </label>
                  <textarea
                    id="helpMessage"
                    name="helpMessage"
                    value={formData.helpMessage}
                    onChange={handleInputChange}
                    required
                    rows={4}
                    className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-ring focus:border-transparent transition-all resize-none text-foreground placeholder:text-muted-foreground"
                    placeholder="Tell us about your current challenges, goals, or specific areas where you'd like to see how Cyrenza can help..."
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-8 border-t border-border">
                <button
                  type="submit"
                  disabled={!isFormValid() || isSubmitting}
                  className={`w-full py-4 px-6 rounded-lg font-semibold text-lg transition-all tracking-tight ${
                    isFormValid() && !isSubmitting
                      ? 'bg-primary text-primary-foreground hover:opacity-90 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                      : 'bg-muted text-muted-foreground cursor-not-allowed'
                  }`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center space-x-3">
                      <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                      <span>Scheduling Your Demo...</span>
                    </div>
                  ) : (
                    'Schedule My Demo'
                  )}
                </button>
                <p className="text-sm text-muted-foreground text-center mt-6 leading-relaxed">
                  By submitting this form, you agree to our terms and privacy policy. 
                  We'll contact you within 24 hours to schedule your demo.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
