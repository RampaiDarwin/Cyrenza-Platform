import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { useAuthStore } from '@/stores';

interface RegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
  marketingEmails: boolean;
}

export const RegisterNew: React.FC = () => {
  const navigate = useNavigate();
  const { 
    register: registerUser, 
    loginWithGoogle,
    loading, 
    error, 
    clearError 
  } = useAuthStore();

  // Note: Auto-redirect removed - users should be able to access register page even if previously authenticated
  
  const [formData, setFormData] = useState<RegisterFormData>({
    firstName: '',
    lastName: '',
    email: '',
    company: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
    marketingEmails: false
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear errors when user starts typing
    if (error) clearError();
    if (validationErrors.length > 0) setValidationErrors([]);
  };

  const validateForm = (): boolean => {
    const errors: string[] = [];

    if (!formData.firstName.trim()) errors.push('First name is required');
    if (!formData.lastName.trim()) errors.push('Last name is required');
    if (!formData.email.trim()) errors.push('Email is required');
    if (!formData.company.trim()) errors.push('Company name is required');
    if (!formData.password) errors.push('Password is required');
    if (formData.password.length < 8) errors.push('Password must be at least 8 characters');
    if (formData.password !== formData.confirmPassword) errors.push('Passwords do not match');
    if (!formData.acceptTerms) errors.push('You must accept the terms and conditions');

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      await registerUser({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        company: formData.company,
        password: formData.password
      });
      
      // Always redirect to workspace after successful registration
      console.log('[Register] Registration completed, navigating to workspace');
      navigate('/app/workspace');
    } catch (err) {
      console.error('Registration failed:', err);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      console.log('[GoogleRegister] Starting Google registration...');
      // loginWithGoogle() will redirect to Google OAuth - no need to navigate
      // The user will return to /auth/callback after Google authentication
      await loginWithGoogle();
      
    } catch (err) {
      console.error('Google sign up failed:', err);
    }
  };

  return (
    <AuthLayout title="Create Account">
      <section>
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Error Messages */}
          {(error || validationErrors.length > 0) && (
            <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-md">
              {error && <p className="text-red-600 dark:text-red-400 text-sm mb-2">{error}</p>}
              {validationErrors.map((err, index) => (
                <p key={index} className="text-red-600 dark:text-red-400 text-sm">{err}</p>
              ))}
            </div>
          )}

          {/* First Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              First Name *
            </label>
            <input
              type="text"
              name="firstName"
              required
              value={formData.firstName}
              onChange={handleInputChange}
              className="w-full px-3 py-3 border-0 border-b border-gray-200 dark:border-[#3a3a3a] bg-transparent text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-0 focus:border-gray-200 dark:focus:border-[#3a3a3a] transition-colors text-sm rounded-none"
              placeholder="John"
            />
          </div>

          {/* Last Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Last Name *
            </label>
            <input
              type="text"
              name="lastName"
              required
              value={formData.lastName}
              onChange={handleInputChange}
              className="w-full px-3 py-3 border-0 border-b border-gray-200 dark:border-[#3a3a3a] bg-transparent text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-0 focus:border-gray-200 dark:focus:border-[#3a3a3a] transition-colors text-sm rounded-none"
              placeholder="Doe"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email Address *
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-3 py-3 border-0 border-b border-gray-200 dark:border-[#3a3a3a] bg-transparent text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-0 focus:border-gray-200 dark:focus:border-[#3a3a3a] transition-colors text-sm rounded-none"
              placeholder="john@company.com"
            />
          </div>

          {/* Company */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Company Name *
            </label>
            <input
              type="text"
              name="company"
              required
              value={formData.company}
              onChange={handleInputChange}
              className="w-full px-3 py-3 border-0 border-b border-gray-200 dark:border-[#3a3a3a] bg-transparent text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-0 focus:border-gray-200 dark:focus:border-[#3a3a3a] transition-colors text-sm rounded-none"
              placeholder="Your Company Inc."
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-3 py-3 pr-12 border-0 border-b border-gray-200 dark:border-[#3a3a3a] bg-transparent text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-0 focus:border-gray-200 dark:focus:border-[#3a3a3a] transition-colors text-sm rounded-none"
                placeholder="Create a strong password"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowPassword(!showPassword);
                }}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Must be at least 8 characters long
            </p>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Confirm Password *
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="w-full px-3 py-3 pr-12 border-0 border-b border-gray-200 dark:border-[#3a3a3a] bg-transparent text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-0 focus:border-gray-200 dark:focus:border-[#3a3a3a] transition-colors text-sm rounded-none"
                placeholder="Confirm your password"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowConfirmPassword(!showConfirmPassword);
                }}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Terms and Marketing Checkboxes */}
          <div className="space-y-3">
            <label className="flex items-start">
              <input
                type="checkbox"
                name="acceptTerms"
                checked={formData.acceptTerms}
                onChange={handleInputChange}
                className="w-4 h-4 mt-0.5 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary focus:ring-2 dark:bg-[#3a3a3a] dark:border-gray-600"
              />
              <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                I agree to the{' '}
                <a href="https://cyrenza.com/legal/terms" target="_blank" rel="noopener noreferrer" className="text-black dark:text-white hover:underline">
                  Terms of Use
                </a>{' '}
                and{' '}
                <a href="https://cyrenza.com/legal/privacy" target="_blank" rel="noopener noreferrer" className="text-black dark:text-white hover:underline">
                  Privacy Policy
                </a>{' '}
                *
              </span>
            </label>
            
            <label className="flex items-start">
              <input
                type="checkbox"
                name="marketingEmails"
                checked={formData.marketingEmails}
                onChange={handleInputChange}
                className="w-4 h-4 mt-0.5 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary focus:ring-2 dark:bg-[#3a3a3a] dark:border-gray-600"
              />
              <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                I would like to receive marketing emails about Cyrenza updates and features
              </span>
            </label>
          </div>

          {/* Create Account Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black dark:bg-white text-white dark:text-black py-3 px-6 rounded-md font-medium hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 text-sm"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white dark:border-black border-t-transparent rounded-full animate-spin"></div>
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200 dark:border-[#3a3a3a]"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-gray-900 text-gray-500">or</span>
            </div>
          </div>

          {/* Google Sign Up */}
          <button
            type="button"
            onClick={handleGoogleSignUp}
            className="w-full flex items-center justify-center gap-3 py-3 px-6 border border-gray-200 dark:border-[#3a3a3a] text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          {/* Log in Link */}
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="text-black dark:text-white hover:underline font-medium">
                Log in
              </Link>
            </p>
          </div>
        </form>
      </section>
    </AuthLayout>
  );
};
