import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, CheckCircle } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { useAuthStore } from '@/store';

interface ResetPasswordFormData {
  newPassword: string;
  confirmPassword: string;
}

export const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  
  const { loading, error, clearError } = useAuthStore();
  
  const [formData, setFormData] = useState<ResetPasswordFormData>({
    newPassword: '',
    confirmPassword: '',
  });

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [localError, setLocalError] = useState<string>('');
  const [success, setSuccess] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  // Clear error when component mounts or when user starts typing
  useEffect(() => {
    clearError();
    setLocalError('');
  }, [clearError]);

  // Validate token exists
  useEffect(() => {
    if (!token) {
      setLocalError('Invalid or missing reset token. Please request a new password reset link.');
    }
  }, [token]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear errors when user starts typing
    if (error) clearError();
    if (localError) setLocalError('');
  };

  const validatePassword = (password: string): string | null => {
    if (password.length < 8) {
      return 'Password must be at least 8 characters long';
    }
    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one uppercase letter';
    }
    if (!/[a-z]/.test(password)) {
      return 'Password must contain at least one lowercase letter';
    }
    if (!/[0-9]/.test(password)) {
      return 'Password must contain at least one number';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate token
    if (!token) {
      setLocalError('Invalid or missing reset token. Please request a new password reset link.');
      return;
    }

    // Validate passwords match
    if (formData.newPassword !== formData.confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    // Validate password strength
    const passwordError = validatePassword(formData.newPassword);
    if (passwordError) {
      setLocalError(passwordError);
      return;
    }
    
    setResetLoading(true);
    setLocalError('');
    
    try {
      console.log('[ResetPassword] Attempting to reset password...');
      
      const response = await fetch('https://api.cyrenza.com/api/v1/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: token,
          new_password: formData.newPassword,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || result.detail || 'Password reset failed');
      }

      if (result.status !== 'success') {
        throw new Error(result.message || 'Password reset failed');
      }

      console.log('[ResetPassword] Password reset successful');
      setSuccess(true);
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);
      
    } catch (err: any) {
      console.error('[ResetPassword] Password reset failed:', err);
      setLocalError(err.message || 'Failed to reset password. Please try again.');
    } finally {
      setResetLoading(false);
    }
  };

  // Show success message
  if (success) {
    return (
      <AuthLayout title="Password Reset Successful">
        <section>
          <div className="text-center space-y-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100">
                Password Reset Complete
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Your password has been successfully reset. You can now log in with your new password.
              </p>
            </div>

            <div className="pt-4">
              <Link
                to="/login"
                className="inline-block w-full bg-black dark:bg-white text-white dark:text-black py-3 px-6 font-medium hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors text-center text-sm"
              >
                Go to Login
              </Link>
            </div>

            <div className="text-xs text-gray-500 dark:text-gray-500">
              Redirecting to login page in 3 seconds...
            </div>
          </div>
        </section>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Reset Password">
      <section>
        <div className="mb-6">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Enter your new password below. Make sure it's strong and secure.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Error Message */}
          {(error || localError) && (
            <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-md">
              <p className="text-red-600 dark:text-red-400 text-sm">{localError || error}</p>
            </div>
          )}

          {/* New Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              New Password *
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                name="newPassword"
                required
                value={formData.newPassword}
                onChange={handleInputChange}
                className="w-full px-3 py-3 pr-12 border-0 border-b border-gray-200 dark:border-[#3a3a3a] bg-transparent text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-0 focus:border-gray-200 dark:focus:border-[#3a3a3a] transition-colors text-sm rounded-none"
                placeholder="Enter new password"
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Must be at least 8 characters with uppercase, lowercase, and numbers
            </p>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Confirm New Password *
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="w-full px-3 py-3 pr-12 border-0 border-b border-gray-200 dark:border-[#3a3a3a] bg-transparent text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-0 focus:border-gray-200 dark:focus:border-[#3a3a3a] transition-colors text-sm rounded-none"
                placeholder="Confirm new password"
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Reset Password Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={resetLoading || loading || !token}
              className="w-full bg-black dark:bg-white text-white dark:text-black py-3 px-6 font-medium hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 text-sm"
            >
              {(resetLoading || loading) ? (
                <>
                  <div className="w-4 h-4 border-2 border-white dark:border-black border-t-transparent rounded-full animate-spin"></div>
                  <span>Resetting Password...</span>
                </>
              ) : (
                <>
                  <span>Reset Password</span>
                </>
              )}
            </button>
          </div>

          {/* Back to Login */}
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            <p>
              Remember your password?{' '}
              <Link to="/login" className="text-black dark:text-white hover:underline font-medium">
                Back to Login
              </Link>
            </p>
          </div>

          {/* Terms Notice */}
          <div className="text-xs text-gray-500 dark:text-gray-500 text-center">
            <p>
              By resetting your password, you agree to our{' '}
              <a href="https://cyrenza.com/legal/terms" target="_blank" rel="noopener noreferrer" className="text-gray-700 dark:text-gray-300 hover:underline">
                Terms of Use
              </a>{' '}
              and{' '}
              <a href="https://cyrenza.com/legal/privacy" target="_blank" rel="noopener noreferrer" className="text-gray-700 dark:text-gray-300 hover:underline">
                Privacy Policy
              </a>
              .
            </p>
          </div>
        </form>
      </section>
    </AuthLayout>
  );
};
