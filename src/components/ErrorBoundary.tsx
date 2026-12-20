import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let friendlyMessage = 'Something went wrong while syncing data.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error) {
        if (parsed.error.includes('Quota exceeded')) {
          friendlyMessage =
            'Daily database quota reached. Your local session remains usable, and quota resets tomorrow.';
        } else if (parsed.error.includes('Missing or insufficient permissions')) {
          friendlyMessage =
            'You do not have permission for this record. Sign in with an authorized account or switch back to Home.';
        } else {
          friendlyMessage = parsed.error;
        }
      }
    } catch {
      if (error.message) {
        friendlyMessage = error.message;
      }
    }
    return { hasError: true, message: friendlyMessage };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Application error boundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F4F7F9] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#BDC9C6] rounded p-6 flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="w-5 h-5 text-[#B80938] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <h1 className="font-[family-name:var(--font-headline)] text-[18px] leading-[24px] font-semibold text-[#181C1C]">
                  Unable to complete request
                </h1>
                <p className="text-[13px] leading-[19px] text-[#3E4947]">
                  {this.state.message}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#005C55] text-white text-[13px] leading-[18px] font-semibold hover:bg-[#0F766E] cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Reload View</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
