'use client';

import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onReset?: () => void;
  retryLabel?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary] Caught error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="flex min-h-[200px] items-center justify-center p-8">
          <div className="text-center space-y-3 max-w-md">
            <h2 className="text-lg font-semibold tracking-[-0.025em] text-foreground">
              Something went wrong
            </h2>
            <p className="text-sm text-muted-foreground tracking-[-0.025em]">
              {typeof this.state.error?.message === 'string' ? this.state.error.message : 'An unexpected error occurred.'}
            </p>
            <button
              onClick={() => {
                if (this.props.onReset) this.props.onReset();
                else this.setState({ hasError: false, error: null });
              }}
              className="ui-control-copy px-4 py-2   rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              {this.props.retryLabel || 'Try again'}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
