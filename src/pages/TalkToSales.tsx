import React, { useState } from 'react';
import { ArrowRight, Upload, X, Building2, Users, Target, FileText, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { InlineDropdown } from '../components/ui/InlineDropdown';
import CyrenzaLogo from '@/assets/cyrenza-logo.svg';

interface TalkToSalesFormData {
  businessName: string;
  businessEmail: string;
  domainSetup: string;
  companyWebsite: string;
  clienteleType: 'upload' | 'type';
  clienteleText: string;
  clienteleFile: File | null;
  aboutBusinessType: 'upload' | 'type';
  aboutBusinessText: string;
  aboutBusinessFile: File | null;
  teamMembersType: 'upload' | 'type';
  teamMembersText: string;
  teamMembersFile: File | null;
  currentProjects: string;
  revenueRange: string;
  organizationalStructure: 'flat' | 'matrixed' | 'departmental' | '';
  location: string;
  phoneNumber: string;
  internalDocs: File[];
}

export const TalkToSales: React.FC = () => {
  const [formData, setFormData] = useState<TalkToSalesFormData>({
    businessName: '',
    businessEmail: '',
    domainSetup: '',
    companyWebsite: '',
    clienteleType: 'type',
    clienteleText: '',
    clienteleFile: null,
    aboutBusinessType: 'type',
    aboutBusinessText: '',
    aboutBusinessFile: null,
    teamMembersType: 'type',
    teamMembersText: '',
    teamMembersFile: null,
    currentProjects: '',
    revenueRange: '',
    organizationalStructure: '',
    location: '',
    phoneNumber: '',
    internalDocs: []
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Dropdown options
  const revenueOptions = [
    { value: '', label: 'Select revenue range' },
    { value: 'under-100k', label: 'Under $100K' },
    { value: '100k-500k', label: '$100K - $500K' },
    { value: '500k-1m', label: '$500K - $1M' },
    { value: '1m-5m', label: '$1M - $5M' },
    { value: '5m-10m', label: '$5M - $10M' },
    { value: '10m-50m', label: '$10M - $50M' },
    { value: '50m-plus', label: '$50M+' }
  ];

  const organizationOptions = [
    { value: '', label: 'Select structure' },
    { value: 'flat', label: 'Flat' },
    { value: 'matrixed', label: 'Matrixed' },
    { value: 'departmental', label: 'Departmental' }
  ];
  const [isSuccess, setIsSuccess] = useState(false);

  const handleInputChange = (field: keyof TalkToSalesFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (field: 'clienteleFile' | 'aboutBusinessFile' | 'teamMembersFile', file: File | null) => {
    setFormData(prev => ({ ...prev, [field]: file }));
  };

  const handleInternalDocsUpload = (files: FileList) => {
    const newFiles = Array.from(files);
    setFormData(prev => ({ 
      ...prev, 
      internalDocs: [...prev.internalDocs, ...newFiles].slice(0, 10) // Limit to 10 files
    }));
  };

  const removeInternalDoc = (index: number) => {
    setFormData(prev => ({
      ...prev,
      internalDocs: prev.internalDocs.filter((_, i) => i !== index)
    }));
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
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white dark:bg-black rounded-lg border border-gray-200 dark:border-gray-800 p-8 text-center">
            <div className="flex justify-center mb-6">
              <img src={CyrenzaLogo} alt="Cyrenza" className="h-12 w-12" />
            </div>
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <ArrowRight className="w-4 h-4 text-white" />
              </div>
            </div>
            
            <h1 className="text-2xl font-regular tracking-tighter text-gray-900 dark:text-gray-100 mb-4">
              Thank You!
            </h1>
            
            <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
              We've received your information and our sales team will reach out within 24 hours to discuss your business needs.
            </p>
            
            <Link 
              to="/"
              className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
            >
              Return to Home
              <ArrowRight className="w-4 h-4" />
            </Link>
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
      <div className="min-h-screen bg-white dark:bg-black">
        <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="max-w-2xl mx-auto text-center mb-12">
          <div className="flex justify-center mb-8">
            <img src={CyrenzaLogo} alt="Cyrenza" className="h-16 w-16" />
          </div>
          <h1 className="text-4xl md:text-5xl font-regular tracking-tighter text-gray-900 dark:text-gray-100 mb-4">
            Talk to Sales
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
            Tell us about your business and we'll show you how Cyrenza can transform your operations.
            Our sales team will provide a personalized demo tailored to your specific needs.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-black rounded-lg border border-gray-200 dark:border-gray-800 p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Business Information */}
              <div className="md:col-span-2">
                <h2 className="text-xl font-medium tracking-tight text-gray-900 dark:text-gray-100 mb-6 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  Business Information
                </h2>
              </div>

              {/* Business Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Business Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.businessName}
                  onChange={(e) => handleInputChange('businessName', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors"
                  placeholder="Your company name"
                />
              </div>

              {/* Business Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Business Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.businessEmail}
                  onChange={(e) => handleInputChange('businessEmail', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors"
                  placeholder="contact@yourcompany.com"
                />
              </div>

              {/* Company Website */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Company Website
                </label>
                <input
                  type="url"
                  value={formData.companyWebsite}
                  onChange={(e) => handleInputChange('companyWebsite', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors"
                  placeholder="https://yourcompany.com"
                />
              </div>

              {/* Optional Domain Setup */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Domain Setup (Optional)
                </label>
                <input
                  type="text"
                  value={formData.domainSetup}
                  onChange={(e) => handleInputChange('domainSetup', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors"
                  placeholder="For email sync or integration later"
                />
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phoneNumber}
                  onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors"
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors"
                  placeholder="City, State/Country"
                />
              </div>

              {/* Company Details */}
              <div className="md:col-span-2 mt-8">
                <h2 className="text-xl font-medium tracking-tight text-gray-900 dark:text-gray-100 mb-6 flex items-center gap-2">
                  <Users className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  Company Details
                </h2>
              </div>

              {/* Clientele */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Clientele
                </label>
                <div className="flex gap-4 mb-3">
                  <button
                    type="button"
                    onClick={() => handleInputChange('clienteleType', 'type')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      formData.clienteleType === 'type'
                        ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    Type Description
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange('clienteleType', 'upload')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      formData.clienteleType === 'upload'
                        ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    Upload File
                  </button>
                </div>
                {formData.clienteleType === 'type' ? (
                  <textarea
                    value={formData.clienteleText}
                    onChange={(e) => handleInputChange('clienteleText', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors"
                    placeholder="Describe your target clientele and customer base..."
                  />
                ) : (
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <input
                      type="file"
                      onChange={(e) => handleFileUpload('clienteleFile', e.target.files?.[0] || null)}
                      className="hidden"
                      id="clientele-file"
                      accept=".pdf,.doc,.docx,.txt"
                    />
                    <label htmlFor="clientele-file" className="cursor-pointer text-sm text-gray-600 dark:text-gray-400">
                      {formData.clienteleFile ? formData.clienteleFile.name : 'Click to upload clientele information'}
                    </label>
                  </div>
                )}
              </div>

              {/* About the Business */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  About the Business (Mission, Industry)
                </label>
                <div className="flex gap-4 mb-3">
                  <button
                    type="button"
                    onClick={() => handleInputChange('aboutBusinessType', 'type')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      formData.aboutBusinessType === 'type'
                        ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    Type Description
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange('aboutBusinessType', 'upload')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      formData.aboutBusinessType === 'upload'
                        ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    Upload File
                  </button>
                </div>
                {formData.aboutBusinessType === 'type' ? (
                  <textarea
                    value={formData.aboutBusinessText}
                    onChange={(e) => handleInputChange('aboutBusinessText', e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors"
                    placeholder="Tell us about your business mission, industry, and what you do..."
                  />
                ) : (
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <input
                      type="file"
                      onChange={(e) => handleFileUpload('aboutBusinessFile', e.target.files?.[0] || null)}
                      className="hidden"
                      id="about-business-file"
                      accept=".pdf,.doc,.docx,.txt"
                    />
                    <label htmlFor="about-business-file" className="cursor-pointer text-sm text-gray-600 dark:text-gray-400">
                      {formData.aboutBusinessFile ? formData.aboutBusinessFile.name : 'Click to upload business information'}
                    </label>
                  </div>
                )}
              </div>

              {/* Team Members */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Team Members
                </label>
                <div className="flex gap-4 mb-3">
                  <button
                    type="button"
                    onClick={() => handleInputChange('teamMembersType', 'type')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      formData.teamMembersType === 'type'
                        ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    Type Description
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange('teamMembersType', 'upload')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      formData.teamMembersType === 'upload'
                        ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    Upload File
                  </button>
                </div>
                {formData.teamMembersType === 'type' ? (
                  <textarea
                    value={formData.teamMembersText}
                    onChange={(e) => handleInputChange('teamMembersText', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors"
                    placeholder="Describe your team structure, key roles, and team size..."
                  />
                ) : (
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <input
                      type="file"
                      onChange={(e) => handleFileUpload('teamMembersFile', e.target.files?.[0] || null)}
                      className="hidden"
                      id="team-members-file"
                      accept=".pdf,.doc,.docx,.txt"
                    />
                    <label htmlFor="team-members-file" className="cursor-pointer text-sm text-gray-600 dark:text-gray-400">
                      {formData.teamMembersFile ? formData.teamMembersFile.name : 'Click to upload team information'}
                    </label>
                  </div>
                )}
              </div>

              {/* Business Operations */}
              <div className="md:col-span-2 mt-8">
                <h2 className="text-xl font-medium tracking-tight text-gray-900 dark:text-gray-100 mb-6 flex items-center gap-2">
                  <Target className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  Business Operations
                </h2>
              </div>

              {/* Current Projects / Pipeline */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Current Projects / Pipeline
                </label>
                <textarea
                  value={formData.currentProjects}
                  onChange={(e) => handleInputChange('currentProjects', e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors"
                  placeholder="Describe your current projects, sales pipeline, and ongoing initiatives..."
                />
              </div>

              {/* Revenue Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Revenue Range (Optional)
                </label>
                <InlineDropdown
                  options={revenueOptions}
                  value={formData.revenueRange}
                  onChange={(value) => handleInputChange('revenueRange', value)}
                  placeholder="Select revenue range"
                  className="w-full"
                />
              </div>

              {/* Organizational Structure */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Organizational Structure
                </label>
                <InlineDropdown
                  options={organizationOptions}
                  value={formData.organizationalStructure}
                  onChange={(value) => handleInputChange('organizationalStructure', value)}
                  placeholder="Select structure"
                  className="w-full"
                />
              </div>

              {/* Internal Documents */}
              <div className="md:col-span-2 mt-8">
                <h2 className="text-xl font-medium tracking-tight text-gray-900 dark:text-gray-100 mb-6 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  Additional Information
                </h2>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Any Internal Docs (Optional)
                </label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6">
                  <div className="text-center mb-4">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <input
                      type="file"
                      multiple
                      onChange={(e) => e.target.files && handleInternalDocsUpload(e.target.files)}
                      className="hidden"
                      id="internal-docs"
                      accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx"
                    />
                    <label htmlFor="internal-docs" className="cursor-pointer text-sm text-gray-600 dark:text-gray-400">
                      Click to upload internal documents (Max 10 files)
                    </label>
                  </div>
                  
                  {formData.internalDocs.length > 0 && (
                    <div className="space-y-2">
                      {formData.internalDocs.map((file, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                          <span className="text-sm text-gray-700 dark:text-gray-300 truncate">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => removeInternalDoc(index)}
                            className="text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="mt-10 pt-8 border-t border-gray-200 dark:border-gray-800">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-black dark:bg-white text-white dark:text-black py-4 px-6 rounded-lg font-medium tracking-tight hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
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
          </div>
        </form>
        </div>
      </div>
    </div>
  );
};
