import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { useAuthStore } from '@/stores';
import type { User } from '@/stores/auth/types';

interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export const LoginNew: React.FC = () => {
  const navigate = useNavigate();
  const { 
    login, 
    isLoading: loading, 
    error, 
    setError
  } = useAuthStore();

  
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [showPassword, setShowPassword] = useState(false);

  // Clear error when component mounts or when user starts typing
  useEffect(() => {
    setError(null);
  }, [setError]);

  // Note: Auto-redirect removed - users should be able to access login page even if previously authenticated

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error when user starts typing
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if demo mode is enabled
    const demoAuthEnabled = import.meta.env.VITE_DEMO_AUTH_ENABLED === 'true';
    
    if (demoAuthEnabled) {
      console.log('🎭 [DEMO MODE] Skipping backend login, using demo auth');
      
      // Create demo user directly
      const demoUser: User = {
        user_id: 'demo-user-001',
        email: 'demo@cyrenza.com',
        name: 'Demo User',
        roles: ['employee'],
        scopes: [],
        tenant_id: 'demo-tenant-001',
        workspaces: ['demo-workspace-001'],
        default_workspace_id: 'demo-workspace-001',
        preferences: {
          theme: 'light',
          notification_settings: {
            email_enabled: true,
            push_enabled: true,
            workflow_completed: true,
            agent_mentions: true,
          },
          ui_settings: {
            sidebar_collapsed: false,
            chat_panel_width: 400,
          },
        },
        created_at: new Date().toISOString(),
      };
      
      // Set demo authentication state
      useAuthStore.setState({
        user: demoUser,
        accessToken: 'demo-token-12345',
        isAuthenticated: true,
        isLoading: false,
        error: null,
        currentTenantId: 'demo-tenant-001',
        currentWorkspaceId: 'demo-workspace-001',
      });
      
      // Store demo data in localStorage
      localStorage.setItem('cyrenza_token', 'demo-token-12345');
      localStorage.setItem('currentUserId', 'demo-user-001');
      localStorage.setItem('userEmail', 'demo@cyrenza.com');
      localStorage.setItem('currentTenantId', 'demo-tenant-001');
      
      console.log('✅ [DEMO MODE] Demo login complete, navigating to workspace...');
      navigate('/app/workspace');
      return;
    }
    
    // Normal backend login flow
    try {
      console.log('[Login] Starting login process...');
      await login({ 
        email: formData.email, 
        password: formData.password 
      });
      
      // Navigate immediately - Workspace component will handle loading states
      console.log('[Login] Login completed, navigating to workspace');
      navigate('/app/workspace');
      
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  const handleGoogleLogin = async () => {
    // Check if demo mode is enabled
    const demoAuthEnabled = import.meta.env.VITE_DEMO_AUTH_ENABLED === 'true';
    
    if (demoAuthEnabled) {
      console.log('🎭 [DEMO MODE] Skipping Google OAuth, using demo auth');
      
      // Create demo user directly
      const demoUser: User = {
        user_id: 'demo-user-001',
        email: 'demo@cyrenza.com',
        name: 'Demo User',
        roles: ['employee'],
        scopes: [],
        tenant_id: 'demo-tenant-001',
        workspaces: ['demo-workspace-001'],
        default_workspace_id: 'demo-workspace-001',
        preferences: {
          theme: 'light',
          notification_settings: {
            email_enabled: true,
            push_enabled: true,
            workflow_completed: true,
            agent_mentions: true,
          },
          ui_settings: {
            sidebar_collapsed: false,
            chat_panel_width: 400,
          },
        },
        created_at: new Date().toISOString(),
      };
      
      // Set demo authentication state
      useAuthStore.setState({
        user: demoUser,
        accessToken: 'demo-token-12345',
        isAuthenticated: true,
        isLoading: false,
        error: null,
        currentTenantId: 'demo-tenant-001',
        currentWorkspaceId: 'demo-workspace-001',
      });
      
      // Store demo data in localStorage
      localStorage.setItem('cyrenza_token', 'demo-token-12345');
      localStorage.setItem('currentUserId', 'demo-user-001');
      localStorage.setItem('userEmail', 'demo@cyrenza.com');
      localStorage.setItem('currentTenantId', 'demo-tenant-001');
      
      console.log('✅ [DEMO MODE] Demo login complete, navigating to workspace...');
      navigate('/app/workspace');
      return;
    }
    
    // Normal Google OAuth flow - navigate to OAuth URL
    try {
      console.log('[Google] Starting Google login...');
      // OAuth redirect not implemented yet - show error
      setError('Google OAuth not configured. Please use email/password login.');
    } catch (err) {
      console.error('Google login failed:', err);
      setError('Failed to initiate Google login');
    }
  };

  return (
    <AuthLayout title="Log in">
      <section>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Error Message */}
          {error && (
            <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-md">
              <p className="text-destructive text-sm">{error}</p>
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">
              Email Address *
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-3 py-3 border-0 border-b border-border bg-transparent text-foreground focus:outline-none focus:ring-0 focus:border-border transition-colors text-sm rounded-none"
              placeholder="john@company.com"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">
              Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-3 py-3 pr-12 border-0 border-b border-border bg-transparent text-foreground focus:outline-none focus:ring-0 focus:border-border transition-colors text-sm rounded-none"
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between">
            <label className="flex items-center">
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleInputChange}
                className="w-4 h-4 text-primary bg-muted border-border rounded focus:ring-primary focus:ring-2"
              />
              <span className="ml-2 text-sm text-muted-foreground">Remember me</span>
            </label>
            
            <Link 
              to="/forgot-password" 
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          {/* Log in Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-foreground text-background py-3 px-6 font-medium hover:bg-foreground/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 text-sm"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-background border-t-transparent rounded-full animate-spin"></div>
                  <span>Logging in...</span>
                </>
              ) : (
                <>
                  <span>Log in</span>
                </>
              )}
            </button>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-background text-muted-foreground">or</span>
            </div>
          </div>

          {/* Google Sign In */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 py-3 px-6 border border-border text-sm font-medium text-muted-foreground bg-background hover:bg-accent transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          {/* Sign Up Link */}
          <div className="text-center text-sm text-muted-foreground">
            <p>
              Don't have an account?{' '}
              <Link to="/auth/register" className="text-foreground hover:underline font-medium">
                Sign up
              </Link>
            </p>
          </div>

          {/* Terms Notice */}
          <div className="text-xs text-muted-foreground text-center">
            <p>
              By signing in, you agree to our{' '}
              <a href="https://cyrenza.com/legal/terms" target="_blank" rel="noopener noreferrer" className="text-foreground hover:underline">
                Terms of Use
              </a>{' '}
              and{' '}
              <a href="https://cyrenza.com/legal/privacy" target="_blank" rel="noopener noreferrer" className="text-foreground hover:underline">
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
