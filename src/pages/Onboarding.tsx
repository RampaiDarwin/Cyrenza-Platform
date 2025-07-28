import React, { useState } from 'react';
import { ArrowRight, Building2, Target, ArrowLeft, CheckCircle, Zap, Calendar, BarChart3, Play } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { InlineDropdown } from '../components/ui/InlineDropdown';
import { Tooltip } from '@/components/ui/tooltip';
import CyrenzaLogo from '@/assets/cyrenza-logo.svg';

interface OnboardingFormData {
  businessName: string;
  businessEmail: string;
  role: string;
  teamSize: string;
  industry: string;
  primaryGoal: string;
  currentChallenges: string;
  experienceLevel: string;
  monthlyBudget: string;
  preferredIntegrations: string[];
  setupPreference: string;
}

export const Onboarding: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;
  
  const [formData, setFormData] = useState<OnboardingFormData>({
    businessName: '',
    businessEmail: '',
    role: '',
    teamSize: '',
    industry: '',
    primaryGoal: '',
    currentChallenges: '',
    experienceLevel: '',
    monthlyBudget: '',
    preferredIntegrations: [],
    setupPreference: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Dropdown options
  const roleOptions = [
    { value: '', label: 'Select your role' },
    { value: 'ceo', label: 'CEO / Founder' },
    { value: 'cto', label: 'CTO / Tech Lead' },
    { value: 'manager', label: 'Team Manager' },
    { value: 'operations', label: 'Operations Manager' },
    { value: 'marketing', label: 'Marketing Manager' },
    { value: 'sales', label: 'Sales Manager' },
    { value: 'hr', label: 'HR Manager' },
    { value: 'other', label: 'Other' }
  ];

  const teamSizeOptions = [
    { value: '', label: 'Select team size' },
    { value: '1', label: 'Just me' },
    { value: '2-5', label: '2-5 people' },
    { value: '6-20', label: '6-20 people' },
    { value: '21-50', label: '21-50 people' },
    { value: '51-200', label: '51-200 people' },
    { value: '200+', label: '200+ people' }
  ];

  const industryOptions = [
    { value: '', label: 'Select industry' },
    { value: 'technology', label: 'Technology' },
    { value: 'finance', label: 'Finance' },
    { value: 'healthcare', label: 'Healthcare' },
    { value: 'education', label: 'Education' },
    { value: 'retail', label: 'Retail/E-commerce' },
    { value: 'manufacturing', label: 'Manufacturing' },
    { value: 'consulting', label: 'Consulting' },
    { value: 'marketing', label: 'Marketing/Advertising' },
    { value: 'real-estate', label: 'Real Estate' },
    { value: 'other', label: 'Other' }
  ];

  const goalOptions = [
    { value: '', label: 'Select primary goal' },
    { value: 'automate-tasks', label: 'Automate repetitive tasks' },
    { value: 'improve-efficiency', label: 'Improve team efficiency' },
    { value: 'reduce-costs', label: 'Reduce operational costs' },
    { value: 'scale-operations', label: 'Scale operations' },
    { value: 'better-analytics', label: 'Better data analytics' },
    { value: 'customer-service', label: 'Enhance customer service' },
    { value: 'project-management', label: 'Better project management' }
  ];

  const experienceOptions = [
    { value: '', label: 'Select experience level' },
    { value: 'beginner', label: 'New to AI automation' },
    { value: 'intermediate', label: 'Some experience with AI tools' },
    { value: 'advanced', label: 'Very familiar with AI automation' }
  ];

  const budgetOptions = [
    { value: '', label: 'Select monthly budget' },
    { value: 'under-500', label: 'Under $500' },
    { value: '500-2000', label: '$500 - $2,000' },
    { value: '2000-5000', label: '$2,000 - $5,000' },
    { value: '5000-10000', label: '$5,000 - $10,000' },
    { value: '10000+', label: '$10,000+' }
  ];

  const setupOptions = [
    { value: '', label: 'How would you like to start?' },
    { value: 'guided', label: 'Guided setup with assistance' },
    { value: 'self-service', label: 'Self-service setup' },
    { value: 'demo-first', label: 'Demo first, then setup' }
  ];

  const integrationOptions = [
    'Slack', 'Microsoft Teams', 'Google Workspace', 'Notion', 'Trello', 'Asana', 
    'Monday.com', 'Zapier', 'HubSpot', 'Salesforce', 'Zoom', 'Calendly'
  ];

  const handleInputChange = (field: keyof OnboardingFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleIntegrationToggle = (integration: string) => {
    setFormData(prev => ({
      ...prev,
      preferredIntegrations: prev.preferredIntegrations.includes(integration)
        ? prev.preferredIntegrations.filter(i => i !== integration)
        : [...prev.preferredIntegrations, integration]
    }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsSubmitting(false);
    setIsSuccess(true);
  };

  const isStepComplete = (step: number) => {
    switch (step) {
      case 1:
        return formData.businessName && formData.businessEmail && formData.role && formData.teamSize;
      case 2:
        return formData.industry && formData.primaryGoal && formData.currentChallenges;
      case 3:
        return formData.experienceLevel && formData.monthlyBudget;
      case 4:
        return formData.setupPreference;
      default:
        return false;
    }
  };

  // Success state - redirect to product tour
  if (isSuccess) {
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
              <div className="text-sm text-muted-foreground">
                Step {totalSteps} of {totalSteps} Complete
              </div>
            </div>
          </div>
        </div>

        {/* Success Content */}
        <div className="min-h-screen bg-white dark:bg-black">
          <div className="container mx-auto px-4 py-20">
            <div className="max-w-2xl mx-auto text-center">
              <div className="bg-card rounded-md p-8 lg:p-14 shadow-sm border border-border">
                <div className="flex justify-center mb-6">
                  <img src={CyrenzaLogo} alt="Cyrenza" className="h-16 w-16" />
                </div>
                <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-8">
                  <CheckCircle className="w-10 h-10 text-green-500" />
                </div>
                
                <h1 className="text-3xl md:text-4xl font-regular tracking-tight text-foreground mb-6">
                  Welcome to Cyrenza!
                </h1>
                
                <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                  Great! We've set up your personalized AI workforce based on your preferences. 
                  Let's take a quick tour to show you around and help you get started.
                </p>
                
                <div className="space-y-4">
                  <button
                    onClick={() => navigate('/product-tour')}
                    className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity font-medium text-lg"
                  >
                    <Play className="w-5 h-5" />
                    Start Product Tour
                    <span className="text-sm opacity-80">(2 minutes)</span>
                  </button>
                  
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="w-full flex items-center justify-center gap-3 px-6 py-4 border border-border rounded-lg hover:bg-muted transition-colors font-medium"
                  >
                    <BarChart3 className="w-5 h-5" />
                    Skip to Dashboard
                  </button>
                </div>

                <div className="mt-8 pt-6 border-t border-border">
                  <p className="text-sm text-muted-foreground mb-4">
                    Need help getting started?
                  </p>
                  <Link
                    to="/demo"
                    className="inline-flex items-center text-primary hover:opacity-80 transition-opacity text-sm font-medium"
                  >
                    <Calendar className="w-4 h-4 mr-2" />
                    Schedule a 15-minute onboarding call
                  </Link>
                </div>
              </div>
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
            <div className="text-sm text-muted-foreground">
              Step {currentStep} of {totalSteps}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-muted">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex">
            {Array.from({ length: totalSteps }, (_, i) => (
              <div
                key={i}
                className={`flex-1 h-2 ${
                  i + 1 <= currentStep ? 'bg-primary' : 'bg-border'
                } ${i > 0 ? 'ml-1' : ''}`}
              />
            ))}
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
            <h1 className="text-4xl md:text-5xl font-regular tracking-tighter text-foreground mb-4">
              Welcome to Cyrenza
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Let's personalize your AI workforce experience. This will take just 2 minutes.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
            <div className="bg-card rounded-lg border border-border p-8">
              
              {/* Step 1: Basic Information */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-medium tracking-tight text-foreground mb-6 flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      Tell us about yourself
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Tooltip 
                        content="Enter your company or business name - this helps us personalize your AI workforce" 
                        position="top"
                        variant="default"
                        size="default"
                      >
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Business/Company Name *
                        </label>
                      </Tooltip>
                      <input
                        type="text"
                        required
                        value={formData.businessName}
                        onChange={(e) => handleInputChange('businessName', e.target.value)}
                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors"
                        placeholder="Your Business Name"
                      />
                    </div>

                    <div>
                      <Tooltip 
                        content="We'll use this email for account notifications and updates about your AI employees" 
                        position="top"
                        variant="default"
                        size="default"
                      >
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Work Email *
                        </label>
                      </Tooltip>
                      <input
                        type="email"
                        required
                        value={formData.businessEmail}
                        onChange={(e) => handleInputChange('businessEmail', e.target.value)}
                        className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors"
                        placeholder="you@company.com"
                      />
                    </div>

                    <div>
                      <Tooltip 
                        content="Your role helps us recommend the most relevant AI employees for your needs" 
                        position="top"
                        variant="default"
                        size="default"
                      >
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Your Role *
                        </label>
                      </Tooltip>
                      <InlineDropdown
                        options={roleOptions}
                        value={formData.role}
                        onChange={(value) => handleInputChange('role', value)}
                        placeholder="Select your role"
                        className="w-full"
                      />
                    </div>

                    <div>
                      <Tooltip 
                        content="Team size helps us scale your AI workforce recommendations appropriately" 
                        position="top"
                        variant="default"
                        size="default"
                      >
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Team Size *
                        </label>
                      </Tooltip>
                      <InlineDropdown
                        options={teamSizeOptions}
                        value={formData.teamSize}
                        onChange={(value) => handleInputChange('teamSize', value)}
                        placeholder="Select team size"
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Business Details */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-medium tracking-tight text-foreground mb-6 flex items-center gap-2">
                      <Target className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      Your Business Goals
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Tooltip 
                        content="Industry helps us configure AI employees with relevant knowledge and capabilities" 
                        position="top"
                        variant="default"
                        size="default"
                      >
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Industry *
                        </label>
                      </Tooltip>
                      <InlineDropdown
                        options={industryOptions}
                        value={formData.industry}
                        onChange={(value) => handleInputChange('industry', value)}
                        placeholder="Select industry"
                        className="w-full"
                      />
                    </div>

                    <div>
                      <Tooltip 
                        content="Your primary goal helps us prioritize which AI employees to set up first" 
                        position="top"
                        variant="default"
                        size="default"
                      >
                        <label className="block text-sm font-medium text-foreground mb-2">
                          Primary Goal *
                        </label>
                      </Tooltip>
                      <InlineDropdown
                        options={goalOptions}
                        value={formData.primaryGoal}
                        onChange={(value) => handleInputChange('primaryGoal', value)}
                        placeholder="Select primary goal"
                        className="w-full"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Current Challenges *
                    </label>
                    <textarea
                      required
                      value={formData.currentChallenges}
                      onChange={(e) => handleInputChange('currentChallenges', e.target.value)}
                      rows={4}
                      className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition-colors"
                      placeholder="What are the biggest challenges you're facing that AI could help solve?"
                    />
                  </div>
                </div>
              )}

              {/* Step 3: Experience & Budget */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-medium tracking-tight text-foreground mb-6 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      Experience & Investment
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        AI Experience Level *
                      </label>
                      <InlineDropdown
                        options={experienceOptions}
                        value={formData.experienceLevel}
                        onChange={(value) => handleInputChange('experienceLevel', value)}
                        placeholder="Select experience level"
                        className="w-full"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Monthly Budget *
                      </label>
                      <InlineDropdown
                        options={budgetOptions}
                        value={formData.monthlyBudget}
                        onChange={(value) => handleInputChange('monthlyBudget', value)}
                        placeholder="Select monthly budget"
                        className="w-full"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-4">
                      Preferred Integrations (Optional)
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {integrationOptions.map((integration) => (
                        <label key={integration} className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.preferredIntegrations.includes(integration)}
                            onChange={() => handleIntegrationToggle(integration)}
                            className="rounded border-border text-primary focus:ring-gray-400"
                          />
                          <span className="text-sm text-foreground">{integration}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Setup Preference */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-medium tracking-tight text-foreground mb-6 flex items-center gap-2">
                      <Zap className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      Let's Get Started
                    </h2>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      How would you like to begin? *
                    </label>
                    <InlineDropdown
                      options={setupOptions}
                      value={formData.setupPreference}
                      onChange={(value) => handleInputChange('setupPreference', value)}
                      placeholder="Choose your preferred approach"
                      className="w-full"
                    />
                  </div>

                  <div className="bg-muted rounded-lg p-6">
                    <h3 className="font-medium text-foreground mb-4">What happens next?</h3>
                    <div className="space-y-3 text-sm text-muted-foreground">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        <span>We'll set up your personalized AI workspace</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        <span>Pre-configured templates based on your industry</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        <span>Quick product tour to show you around</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        <span>Your first AI employee ready to work</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between items-center pt-8 border-t border-border mt-8">
                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={currentStep === 1}
                  className="flex items-center gap-2 px-4 py-2 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Previous
                </button>

                <div className="flex items-center gap-2">
                  {Array.from({ length: totalSteps }, (_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full ${
                        i + 1 <= currentStep ? 'bg-primary' : 'bg-border'
                      }`}
                    />
                  ))}
                </div>

                {currentStep < totalSteps ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={!isStepComplete(currentStep)}
                    className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    Next
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting || !isStepComplete(currentStep)}
                    className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground"></div>
                        Setting up...
                      </>
                    ) : (
                      <>
                        Complete Setup
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
