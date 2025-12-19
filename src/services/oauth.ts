// OAuth Service for Google and Apple Sign-In
import { OAUTH_CONFIG } from '@/config/oauth';

declare global {
  interface Window {
    gapi: any;
    google: any;
    AppleID: any;
  }
}

export interface OAuthResponse {
  success: boolean;
  data?: {
    id: string;
    email: string;
    name: string;
    picture?: string;
    provider: 'google' | 'apple' | 'microsoft';
  };
  error?: string;
}

// Google Sign-In Configuration
const GOOGLE_CLIENT_ID = OAUTH_CONFIG.google.clientId;

// Apple Sign-In Configuration  
const APPLE_CLIENT_ID = OAUTH_CONFIG.apple.clientId;
const APPLE_REDIRECT_URI = OAUTH_CONFIG.apple.redirectUri;

class OAuthService {
  private googleInitialized = false;

  // Initialize Google Sign-In
  async initializeGoogle(): Promise<void> {
    if (this.googleInitialized) return;

    return new Promise((resolve, reject) => {
      // Load Google Sign-In script
      if (!window.google) {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = () => {
          this.setupGoogleSignIn();
          this.googleInitialized = true;
          resolve();
        };
        script.onerror = () => reject(new Error('Failed to load Google Sign-In script'));
        document.head.appendChild(script);
      } else {
        this.setupGoogleSignIn();
        this.googleInitialized = true;
        resolve();
      }
    });
  }

  private setupGoogleSignIn(): void {
    if (window.google) {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response: any) => {
          // This callback will be set by the signInWithGoogle method
          console.log('Google Sign-In response:', response);
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });
    }
  }

  // Google Sign-In
  async signInWithGoogle(): Promise<OAuthResponse> {
    try {
      await this.initializeGoogle();

      // Check if we have a real client ID configured
      if (!OAUTH_CONFIG.google.enabled) {
        console.warn('Google Client ID not configured for production. Using demo mode.');
        return this.simulateGoogleSignIn();
      }

      return new Promise((resolve) => {
        if (!window.google) {
          resolve({
            success: false,
            error: 'Google Sign-In not available'
          });
          return;
        }

        // Create a callback function for this specific sign-in attempt
        const handleCredentialResponse = (response: any) => {
          try {
            // Decode the JWT token to get user info
            const payload = JSON.parse(atob(response.credential.split('.')[1]));
            
            resolve({
              success: true,
              data: {
                id: payload.sub,
                email: payload.email,
                name: payload.name,
                picture: payload.picture,
                provider: 'google'
              }
            });
          } catch (error) {
            resolve({
              success: false,
              error: 'Failed to process Google Sign-In response'
            });
          }
        };

        // Initialize Google Sign-In with our callback
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleCredentialResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        // Render the sign-in button in a temporary container
        const tempDiv = document.createElement('div');
        tempDiv.style.position = 'fixed';
        tempDiv.style.top = '-9999px';
        tempDiv.style.left = '-9999px';
        document.body.appendChild(tempDiv);

        window.google.accounts.id.renderButton(tempDiv, {
          theme: 'outline',
          size: 'large',
          type: 'standard',
          text: 'signin_with',
          shape: 'rectangular',
          logo_alignment: 'left',
          width: 250,
        });

        // Trigger a click on the button to open the sign-in flow
        setTimeout(() => {
          const button = tempDiv.querySelector('div[role="button"]') as HTMLElement;
          if (button) {
            button.click();
          } else {
            // Fallback to prompt if button render fails
            window.google.accounts.id.prompt((notification: any) => {
              if (notification.isNotDisplayed()) {
                console.log('Google Sign-In prompt not displayed:', notification.getNotDisplayedReason());
                resolve({
                  success: false,
                  error: 'Google Sign-In prompt not displayed'
                });
              } else if (notification.isSkippedMoment()) {
                console.log('Google Sign-In prompt skipped:', notification.getSkippedReason());
                resolve({
                  success: false,
                  error: 'Google Sign-In was skipped'
                });
              }
            });
          }
          
          // Clean up the temporary element after a delay
          setTimeout(() => {
            if (tempDiv.parentNode) {
              tempDiv.parentNode.removeChild(tempDiv);
            }
          }, 1000);
        }, 100);

        // Add a timeout to prevent hanging
        setTimeout(() => {
          resolve({
            success: false,
            error: 'Google Sign-In timeout'
          });
        }, 30000);
      });
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Google Sign-In failed'
      };
    }
  }

  // Simulate Google Sign-In for demo
  private async simulateGoogleSignIn(): Promise<OAuthResponse> {
    return new Promise((resolve) => {
      // Create a realistic Google Sign-In popup simulation
      const popup = window.open(
        '',
        'googleSignIn',
        'width=500,height=600,scrollbars=yes,resizable=yes'
      );

      if (!popup) {
        resolve({
          success: false,
          error: 'Popup blocked. Please allow popups and try again.'
        });
        return;
      }

      // Simulate Google Sign-In page
      popup.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Sign in - Google Accounts</title>
          <style>
            body { 
              font-family: 'Google Sans', Roboto, Arial, sans-serif; 
              margin: 0; 
              padding: 20px; 
              background: #fff;
            }
            .container { 
              max-width: 400px; 
              margin: 50px auto; 
              border: 1px solid #dadce0; 
              border-radius: 8px; 
              padding: 40px;
            }
            .logo { 
              text-align: center; 
              margin-bottom: 30px;
            }
            .title { 
              font-size: 24px; 
              font-weight: 400; 
              margin-bottom: 20px; 
              text-align: center;
            }
            .subtitle { 
              font-size: 16px; 
              color: #5f6368; 
              margin-bottom: 30px; 
              text-align: center;
            }
            .button { 
              width: 100%; 
              padding: 12px; 
              background: #1a73e8; 
              color: white; 
              border: none; 
              border-radius: 4px; 
              font-size: 14px; 
              cursor: pointer; 
              margin: 10px 0;
            }
            .button:hover { 
              background: #1765cc; 
            }
            .demo-info {
              background: #e8f0fe;
              border: 1px solid #d2e3fc;
              border-radius: 4px;
              padding: 12px;
              margin: 20px 0;
              font-size: 12px;
              color: #1a73e8;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">
              <svg width="75" height="24" viewBox="0 0 75 24" fill="none">
                <path d="M69.8 12.2c0 6.1-4.7 10.6-10.6 10.6s-10.6-4.5-10.6-10.6S53.3 1.6 59.2 1.6s10.6 4.5 10.6 10.6z" fill="#EA4335"/>
                <path d="M59.2 9.5c1.5 0 2.7 1.2 2.7 2.7s-1.2 2.7-2.7 2.7-2.7-1.2-2.7-2.7 1.2-2.7 2.7-2.7z" fill="#FFF"/>
              </svg>
            </div>
            <h1 class="title">Sign in</h1>
            <p class="subtitle">to continue to Cyrenza Platform</p>
            
            <div class="demo-info">
              <strong>Demo Mode:</strong> This is a simulated Google Sign-In for demonstration purposes.
            </div>
            
            <button class="button" onclick="signIn()">Continue with Demo Account</button>
            <button class="button" onclick="window.close()" style="background: #fff; color: #1a73e8; border: 1px solid #dadce0;">Cancel</button>
          </div>
          
          <script>
            function signIn() {
              // Simulate authentication delay
              setTimeout(() => {
                window.opener.postMessage({
                  type: 'GOOGLE_SIGN_IN_SUCCESS',
                  data: {
                    id: 'google_demo_user_' + Date.now(),
                    email: 'demo@gmail.com',
                    name: 'Demo User',
                    picture: 'https://ui-avatars.com/api/?name=Demo+User&background=4285f4&color=fff',
                    provider: 'google'
                  }
                }, '*');
                window.close();
              }, 1500);
            }
          </script>
        </body>
        </html>
      `);

      // Listen for the popup response
      const messageHandler = (event: MessageEvent) => {
        if (event.data.type === 'GOOGLE_SIGN_IN_SUCCESS') {
          window.removeEventListener('message', messageHandler);
          resolve({
            success: true,
            data: event.data.data
          });
        }
      };

      window.addEventListener('message', messageHandler);

      // Handle popup closed without completion
      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          window.removeEventListener('message', messageHandler);
          resolve({
            success: false,
            error: 'Sign-in was cancelled'
          });
        }
      }, 1000);
    });
  }

  // Apple Sign-In
  async signInWithApple(): Promise<OAuthResponse> {
    try {
      // Check if we have a real Apple client ID configured
      if (!OAUTH_CONFIG.apple.enabled) {
        console.warn('Apple Client ID not configured for production. Using demo mode.');
        return this.simulateAppleSignIn();
      }

      // Real Apple Sign-In implementation
      return new Promise((resolve) => {
        if (!window.AppleID) {
          // Load Apple Sign-In script
          const script = document.createElement('script');
          script.src = 'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js';
          script.async = true;
          script.onload = () => {
            this.performAppleSignIn(resolve);
          };
          script.onerror = () => {
            resolve({
              success: false,
              error: 'Failed to load Apple Sign-In script'
            });
          };
          document.head.appendChild(script);
        } else {
          this.performAppleSignIn(resolve);
        }
      });
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Apple Sign-In failed'
      };
    }
  }

  private performAppleSignIn(resolve: (value: OAuthResponse) => void): void {
    window.AppleID.auth.init({
      clientId: APPLE_CLIENT_ID,
      scope: 'name email',
      redirectURI: APPLE_REDIRECT_URI,
      usePopup: true
    });

    window.AppleID.auth.signIn()
      .then((response: any) => {
        resolve({
          success: true,
          data: {
            id: response.user,
            email: response.email,
            name: response.name ? `${response.name.firstName} ${response.name.lastName}` : 'Apple User',
            provider: 'apple'
          }
        });
      })
      .catch((error: any) => {
        resolve({
          success: false,
          error: error.error || 'Apple Sign-In failed'
        });
      });
  }

  // Simulate Apple Sign-In for demo
  private async simulateAppleSignIn(): Promise<OAuthResponse> {
    return new Promise((resolve) => {
      const popup = window.open(
        '',
        'appleSignIn',
        'width=500,height=700,scrollbars=yes,resizable=yes'
      );

      if (!popup) {
        resolve({
          success: false,
          error: 'Popup blocked. Please allow popups and try again.'
        });
        return;
      }

      // Simulate Apple Sign-In page
      popup.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Sign in with Apple</title>
          <style>
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
              margin: 0; 
              padding: 20px; 
              background: #000;
              color: #fff;
            }
            .container { 
              max-width: 400px; 
              margin: 50px auto; 
              padding: 40px;
              text-align: center;
            }
            .logo { 
              margin-bottom: 30px;
            }
            .title { 
              font-size: 32px; 
              font-weight: 600; 
              margin-bottom: 20px;
            }
            .subtitle { 
              font-size: 17px; 
              color: #a1a1a6; 
              margin-bottom: 40px;
            }
            .button { 
              width: 100%; 
              padding: 16px; 
              background: #fff; 
              color: #000; 
              border: none; 
              border-radius: 8px; 
              font-size: 17px; 
              font-weight: 600; 
              cursor: pointer; 
              margin: 10px 0;
            }
            .button:hover { 
              background: #f5f5f7; 
            }
            .cancel-button {
              background: transparent;
              color: #0066cc;
              border: 1px solid #0066cc;
            }
            .demo-info {
              background: #1c1c1e;
              border: 1px solid #38383a;
              border-radius: 8px;
              padding: 16px;
              margin: 20px 0;
              font-size: 14px;
              color: #0066cc;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">
              <svg width="40" height="48" viewBox="0 0 40 48" fill="white">
                <path d="M28.7 0c.6 6.3-5.8 12.8-12.1 11.9-.7-6 6.3-12.6 12.1-11.9zM29 17.4c6.6-.4 12.3 3.7 12.3 11.3 0 8.1-5.8 16.6-12.8 16.6-3.1 0-5.5-2-8.6-2-3.2 0-6.4 2.1-8.6 2C6.8 44.8 1 36.9 1 28.7c0-9.9 6.2-15.1 12.3-15.1 3.2 0 5.8 2.1 8.6 2.1 2.6 0 5.2-2.3 7.1-2.3z"/>
              </svg>
            </div>
            <h1 class="title">Sign in with Apple</h1>
            <p class="subtitle">Use your Apple ID to sign in to Cyrenza Platform</p>
            
            <div class="demo-info">
              <strong>Demo Mode:</strong> This is a simulated Apple Sign-In for demonstration purposes.
            </div>
            
            <button class="button" onclick="signIn()">Continue with Demo Apple ID</button>
            <button class="button cancel-button" onclick="window.close()">Cancel</button>
          </div>
          
          <script>
            function signIn() {
              setTimeout(() => {
                window.opener.postMessage({
                  type: 'APPLE_SIGN_IN_SUCCESS',
                  data: {
                    id: 'apple_demo_user_' + Date.now(),
                    email: 'demo@icloud.com',
                    name: 'Demo User',
                    picture: 'https://ui-avatars.com/api/?name=Demo+User&background=000&color=fff',
                    provider: 'apple'
                  }
                }, '*');
                window.close();
              }, 2000);
            }
          </script>
        </body>
        </html>
      `);

      const messageHandler = (event: MessageEvent) => {
        if (event.data.type === 'APPLE_SIGN_IN_SUCCESS') {
          window.removeEventListener('message', messageHandler);
          resolve({
            success: true,
            data: event.data.data
          });
        }
      };

      window.addEventListener('message', messageHandler);

      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          window.removeEventListener('message', messageHandler);
          resolve({
            success: false,
            error: 'Sign-in was cancelled'
          });
        }
      }, 1000);
    });
  }

  // Microsoft Sign-In
  async signInWithMicrosoft(): Promise<OAuthResponse> {
    try {
      // Check if we have Microsoft client ID configured
      if (!OAUTH_CONFIG.microsoft.enabled) {
        console.warn('Microsoft Client ID not configured for production. Using demo mode.');
        return this.simulateMicrosoftSignIn();
      }

      // Real Microsoft Sign-In implementation using MSAL
      // For now, fall back to demo until MSAL is implemented
      console.warn('Real Microsoft Sign-In not yet implemented. Using demo mode.');
      return this.simulateMicrosoftSignIn();
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Microsoft Sign-In failed'
      };
    }
  }

  // Simulate Microsoft Sign-In for demo
  private async simulateMicrosoftSignIn(): Promise<OAuthResponse> {
    return new Promise((resolve) => {
      const popup = window.open(
        '',
        'microsoftSignIn',
        'width=500,height=600,scrollbars=yes,resizable=yes'
      );

      if (!popup) {
        resolve({
          success: false,
          error: 'Popup blocked. Please allow popups and try again.'
        });
        return;
      }

      popup.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Microsoft Sign In</title>
          <style>
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              margin: 0; 
              padding: 20px; 
              background: #f3f2f1;
            }
            .container { 
              max-width: 400px; 
              margin: 50px auto; 
              background: white;
              border-radius: 2px;
              box-shadow: 0 2px 6px rgba(0,0,0,0.2);
              padding: 40px;
            }
            .logo { 
              text-align: center; 
              margin-bottom: 30px;
            }
            .title { 
              font-size: 24px; 
              font-weight: 600; 
              margin-bottom: 20px; 
              text-align: center;
            }
            .subtitle { 
              font-size: 15px; 
              color: #605e5c; 
              margin-bottom: 30px; 
              text-align: center;
            }
            .button { 
              width: 100%; 
              padding: 12px; 
              background: #0078d4; 
              color: white; 
              border: none; 
              border-radius: 2px; 
              font-size: 15px; 
              cursor: pointer; 
              margin: 10px 0;
            }
            .button:hover { 
              background: #106ebe; 
            }
            .demo-info {
              background: #deecf9;
              border: 1px solid #0078d4;
              border-radius: 2px;
              padding: 12px;
              margin: 20px 0;
              font-size: 13px;
              color: #0078d4;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">
              <svg width="108" height="24" viewBox="0 0 108 24">
                <path d="M0 0h10.8v10.8H0z" fill="#F25022"/>
                <path d="M12.24 0H23v10.8H12.24z" fill="#7FBA00"/>
                <path d="M0 12.24h10.8V23H0z" fill="#00A4EF"/>
                <path d="M12.24 12.24H23V23H12.24z" fill="#FFB900"/>
              </svg>
            </div>
            <h1 class="title">Sign in</h1>
            <p class="subtitle">to continue to Cyrenza Platform</p>
            
            <div class="demo-info">
              <strong>Demo Mode:</strong> This is a simulated Microsoft Sign-In for demonstration purposes.
            </div>
            
            <button class="button" onclick="signIn()">Sign in with Demo Account</button>
            <button class="button" onclick="window.close()" style="background: white; color: #0078d4; border: 1px solid #0078d4;">Cancel</button>
          </div>
          
          <script>
            function signIn() {
              setTimeout(() => {
                window.opener.postMessage({
                  type: 'MICROSOFT_SIGN_IN_SUCCESS',
                  data: {
                    id: 'microsoft_demo_user_' + Date.now(),
                    email: 'demo@outlook.com',
                    name: 'Demo User',
                    picture: 'https://ui-avatars.com/api/?name=Demo+User&background=0078d4&color=fff',
                    provider: 'microsoft'
                  }
                }, '*');
                window.close();
              }, 1500);
            }
          </script>
        </body>
        </html>
      `);

      const messageHandler = (event: MessageEvent) => {
        if (event.data.type === 'MICROSOFT_SIGN_IN_SUCCESS') {
          window.removeEventListener('message', messageHandler);
          resolve({
            success: true,
            data: event.data.data
          });
        }
      };

      window.addEventListener('message', messageHandler);

      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          window.removeEventListener('message', messageHandler);
          resolve({
            success: false,
            error: 'Sign-in was cancelled'
          });
        }
      }, 1000);
    });
  }
}

export const oauthService = new OAuthService();
