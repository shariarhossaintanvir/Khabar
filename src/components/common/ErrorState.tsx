import React from 'react';
import { AlertCircle, RefreshCw, WifiOff, Store } from 'lucide-react';

interface ErrorStateProps {
  type?: 'network' | 'payment' | 'closed' | 'generic';
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryText?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  type = 'generic',
  title,
  message,
  onRetry,
  retryText = 'Try again',
}) => {
  const getIcon = () => {
    switch (type) {
      case 'network':
        return <WifiOff className="w-6 h-6 text-rose-700 stroke-[1.5]" />;
      case 'closed':
        return <Store className="w-6 h-6 text-amber-700 stroke-[1.5]" />;
      default:
        return <AlertCircle className="w-6 h-6 text-rose-700 stroke-[1.5]" />;
    }
  };

  const getDefaultTitle = () => {
    switch (type) {
      case 'network':
        return 'Connection interrupted';
      case 'payment':
        return 'Payment verification failed';
      case 'closed':
        return 'Kitchen currently closed';
      default:
        return 'Something went wrong';
    }
  };

  const getDefaultMessage = () => {
    switch (type) {
      case 'network':
        return 'Please check your internet connection and try again.';
      case 'payment':
        return 'We could not process your transaction. Please retry or choose Cash on Delivery.';
      case 'closed':
        return 'This restaurant is outside its current opening hours.';
      default:
        return 'An unexpected issue occurred while loading the catalog.';
    }
  };

  return (
    <div className="p-8 text-center max-w-md mx-auto flex flex-col items-center bg-surface-50 rounded-2xl border border-ink/10">
      <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center mb-4">
        {getIcon()}
      </div>
      <h3 className="font-display font-semibold text-lg text-ink mb-1.5">
        {title || getDefaultTitle()}
      </h3>
      <p className="text-sm text-ink-light mb-6 leading-relaxed">
        {message || getDefaultMessage()}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[40px] rounded-xl bg-charcoal-900 hover:bg-charcoal-800 text-white font-medium text-sm transition-colors"
        >
          <RefreshCw className="w-4 h-4 stroke-[1.5]" />
          <span>{retryText}</span>
        </button>
      )}
    </div>
  );
};
